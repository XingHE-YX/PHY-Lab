import { html, LitElement, nothing, render, type PropertyValues } from "lit";
import type {
  ExperimentContext,
  Locale,
} from "../../src/infra/platform/protocols/v2";
import type { DialogHandle } from "../../src/infra/platform/protocols/v2/api/dialog";
import type {
  CheckboxElement,
  SliderElement,
  TabsElement,
} from "../../src/infra/platform/protocols/v2/components";
import {
  chartWidth,
  currentChart,
  energyChart,
  energyWell,
  type ScrubParameter,
} from "./components/plots";
import { rayColor, tube } from "./components/tube";
import { messages, type Messages } from "./locales/messages";
import {
  clamp,
  explorePresets,
  fitSlope,
  limits,
  maxEnergy,
  maxSamples,
  metalList,
  metals,
  normalizeSnapshot,
  observe,
  parameterValue,
  response,
  retardingSetting,
  type ExplorePreset,
  type MetalId,
  type Parameter,
  type Snapshot,
  type SupportTab,
  type View,
} from "./model/photoelectric";
import { styles } from "./styles/workbench";

const parameters = ["frequency", "intensity", "reverse"] as const;
const formula = String.raw`K_{\max}=hf-\phi,\qquad eU_s=K_{\max}`;
const lightLabel = ({ frequency, intensity }: Snapshot["reference"]) =>
  `${frequency} THz · ${intensity}%`;
const measured = (value: number | null, unit: string) =>
  value === null ? "—" : `${value.toFixed(3)} ${unit}`;
const meterLabel = (value: number) =>
  value > 0 && value < 0.001 ? "<0.001 μA" : measured(value, "μA");

export class PhotoelectricExperiment extends LitElement {
  static styles = styles;
  static properties = {
    locale: { state: true },
    data: { state: true },
    plotHeight: { state: true },
    animating: { state: true },
    animTime: { state: true },
  };

  declare locale: Locale;
  declare private data: Snapshot;
  declare private plotHeight: number;
  declare private animating: boolean;
  declare private animTime: number;

  private context?: ExperimentContext;
  private pointer?: { id: number; key: ScrubParameter; target: SVGElement };
  private observedPlot?: Element;
  private frame?: number;
  private lastFrame?: number;
  private reducedMotion = false;
  private readonly help = document.createElement("div");
  private dialog?: DialogHandle;
  private readonly plotObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width > 0 && height > 0) {
      const next = clamp(Math.round((height * chartWidth) / width), 176, 400);
      if (Math.abs(next - this.plotHeight) > 1) this.plotHeight = next;
    }
  });

  constructor() {
    super();
    this.locale = "zh-CN";
    this.data = normalizeSnapshot(null);
    this.plotHeight = 250;
    this.animating = true;
    this.animTime = 0;
    this.help.attachShadow({ mode: "open" });
  }

  initialize(context: ExperimentContext) {
    this.context = context;
    this.locale = context.locale;
    this.data = normalizeSnapshot(context.storage.read<unknown>(null));
  }

  snapshot(): Snapshot {
    return {
      ...this.data,
      settings: { ...this.data.settings },
      reference: { ...this.data.reference },
      samples: [...this.data.samples],
    };
  }

  connectedCallback() {
    super.connectedCallback();
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (this.reducedMotion) this.animating = false;
    document.addEventListener("visibilitychange", this.onVisibility);
    window.addEventListener("pagehide", this.pause);
    this.ensureLoop();
  }

  disconnectedCallback() {
    this.pause();
    this.cancelLoop();
    this.dialog?.close();
    this.plotObserver.disconnect();
    this.observedPlot = undefined;
    render(nothing, this.help.shadowRoot!);
    document.removeEventListener("visibilitychange", this.onVisibility);
    window.removeEventListener("pagehide", this.pause);
    super.disconnectedCallback();
  }

  protected updated(changed: PropertyValues) {
    if (this.dialog && changed.has("locale")) this.updateHelp();
    this.syncPlotObserver();
    if (changed.has("animating") || changed.has("data")) {
      this.ensureLoop();
    }
  }

  private syncPlotObserver() {
    if (!this.isConnected) return;
    const node = this.renderRoot.querySelector(".plot") ?? undefined;
    if (node === this.observedPlot) return;
    if (this.observedPlot) this.plotObserver.unobserve(this.observedPlot);
    if (node) this.plotObserver.observe(node);
    this.observedPlot = node;
  }

  private shouldAnimate() {
    return (
      this.isConnected &&
      !document.hidden &&
      !this.reducedMotion &&
      this.animating &&
      this.data.showParticles &&
      this.data.settings.intensity > 0
    );
  }

  private cancelLoop() {
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.lastFrame = undefined;
  }

  private ensureLoop() {
    if (!this.shouldAnimate()) {
      this.cancelLoop();
      return;
    }
    if (this.frame === undefined) {
      this.lastFrame = undefined;
      this.frame = requestAnimationFrame(this.tick);
    }
  }

  private tick = (now: number) => {
    this.frame = undefined;
    if (!this.shouldAnimate()) {
      this.lastFrame = undefined;
      return;
    }
    const elapsed =
      this.lastFrame === undefined ? 0 : Math.min(now - this.lastFrame, 80);
    this.lastFrame = now;
    if (elapsed > 0) this.animTime += elapsed / 1000;
    this.frame = requestAnimationFrame(this.tick);
  };

  pause = () => {
    const pointer = this.pointer;
    this.pointer = undefined;
    if (pointer?.target.hasPointerCapture(pointer.id))
      pointer.target.releasePointerCapture(pointer.id);
    this.persist();
  };

  private onVisibility = () => {
    if (document.hidden) {
      this.pause();
      this.cancelLoop();
    } else {
      this.ensureLoop();
    }
  };

  private persist() {
    this.context?.storage.write(this.snapshot());
  }

  private set(patch: Partial<Snapshot>, save = true) {
    this.data = { ...this.data, ...patch };
    if (save) this.persist();
  }

  private change(key: Parameter, raw: number, save = true) {
    const value = parameterValue(key, raw);
    if (this.data.settings[key] !== value)
      this.set({ settings: { ...this.data.settings, [key]: value } }, save);
  }

  private selectMetal = (metal: MetalId) => {
    if (metal === this.data.metal) return;
    this.set({ metal, samples: [] });
  };

  private logSample = () => {
    const freq = this.data.settings.frequency;
    const metal = metals[this.data.metal];
    if (freq < metal.cutoff || this.data.samples.includes(freq)) return;
    const next = [...this.data.samples, freq].slice(-maxSamples);
    this.set({ samples: next });
  };

  private clearSamples = () => {
    if (this.data.samples.length === 0) return;
    this.set({ samples: [] });
  };

  private loadExplore(preset: ExplorePreset) {
    this.set({
      metal: preset.metal,
      settings: { ...preset.settings },
      reference: { ...preset.reference },
      view: preset.view,
      support: "formula",
      samples: [],
    });
    void this.updateComplete.then(() => {
      (
        this.renderRoot.querySelector(".observation-tabs") as TabsElement | null
      )?.focus();
    });
  }

  private readonly scrub = {
    start: (event: PointerEvent, key: ScrubParameter, value: number) => {
      if (event.button !== 0 || this.pointer) return;
      const target = event.currentTarget as SVGElement;
      target.setPointerCapture(event.pointerId);
      this.pointer = { id: event.pointerId, key, target };
      this.change(key, value, false);
    },
    move: (event: PointerEvent, key: ScrubParameter, value: number) => {
      if (this.pointer?.id === event.pointerId && this.pointer.key === key)
        this.change(key, value, false);
    },
    end: (event: PointerEvent) => {
      if (this.pointer?.id === event.pointerId) this.pause();
    },
  };

  private selectView = (event: Event) => {
    if (event.target !== event.currentTarget) return;
    const view = (event.currentTarget as TabsElement).value as View;
    if (view !== "current" && view !== "energy" && view !== "well") return;
    this.pause();
    this.set({ view, support: "formula" });
  };

  private selectSupport = (event: Event) => {
    if (event.target !== event.currentTarget) return;
    const support = (event.currentTarget as TabsElement).value as SupportTab;
    this.set({ support });
  };

  private updateHelp() {
    const t = messages(this.locale);
    render(
      html`<style>
          p {
            color: var(--text);
            line-height: 1.65;
            margin: 0 0 12px;
          }
          p:last-child {
            margin-bottom: 0;
          }</style
        >${t.helpBody.map((paragraph) => html`<p>${paragraph}</p>`)}`,
      this.help.shadowRoot!,
    );
    this.dialog?.update({ title: t.help });
  }

  private openHelp = (event: Event) => {
    if (!this.context || this.dialog) return;
    this.pause();
    this.updateHelp();
    const dialog = this.context.dialog.open({
      title: messages(this.locale).help,
      content: this.help,
      returnFocus: event.currentTarget as HTMLElement,
      width: "md",
    });
    this.dialog = dialog;
    void dialog.closed.then(() => {
      if (this.dialog === dialog) this.dialog = undefined;
    });
  };

  private parameter(key: Parameter, t: Messages) {
    const { min, max, step, digits, unit } = limits[key];
    const value = this.data.settings[key];
    const valueText = `${value.toFixed(digits)} ${unit}`;
    return html`
      <div class="parameter">
        <div class="line">
          <span>${t[key]}</span>
          <output>
            ${
              key === "frequency"
                ? html`<span
                    class="freq-dot"
                    style=${`background:${rayColor(value)}`}
                    aria-hidden="true"
                  ></span>`
                : nothing
            }
            ${valueText}
          </output>
        </div>
        <phy-slider
          .label=${t[key]}
          .valueText=${valueText}
          .value=${value}
          .min=${min}
          .max=${max}
          .step=${step}
          @input=${(event: Event) =>
            this.change(key, (event.currentTarget as SliderElement).value)}
        ></phy-slider>
        ${
          key === "frequency"
            ? html`<div class="spectrum-bar" aria-hidden="true"></div>`
            : nothing
        }
        <div class="bounds" aria-hidden="true">
          <span>${min.toFixed(digits)}</span
          ><span>${max.toFixed(digits)} ${unit}</span>
        </div>
      </div>
    `;
  }

  protected render() {
    const t = messages(this.locale);
    const {
      metal: metalId,
      settings,
      reference,
      view,
      support,
      showParticles,
      showTracks,
      samples,
    } = this.data;
    const metal = metals[metalId];
    const observation = observe(settings, metalId);
    const { photon, energy, stop, current, wavelength, status } = observation;
    const meter = meterLabel(current);
    const exploring = support === "explore";

    const samplePoints = samples
      .map((f) => ({ frequency: f, energy: maxEnergy(f, metal.cutoff) }))
      .filter(
        (p): p is { frequency: number; energy: number } => p.energy !== null,
      );
    const slope = fitSlope(samplePoints);

    const entries = [
      ["photon", t.photon, measured(photon, "eV")],
      ["kinetic", t.kinetic, measured(energy, "eV")],
      ["stopping", t.stopping, measured(stop, "V")],
      ["wavelength", t.wavelength, `${wavelength.toFixed(1)} nm`],
    ];

    const formulaNote =
      view === "current"
        ? t.currentNote
        : view === "energy"
          ? t.energyNote
          : t.wellNote;

    return html`
      <header class="heading">
        <div class="heading-main">
          <h1>${t.title}</h1>
          <span class="subtitle">${t.subtitle}</span>
        </div>
        <span class="model-note">${t.modelNote}</span>
      </header>

      <div class="workbench">
        <phy-box class="panel" role="region" aria-label=${t.settings}>
          <div class="panel-heading">
            <h2>${t.settings}</h2>
            <span class="status mono"
              >${metal.symbol} · ${metal.workFunction.toFixed(2)} eV</span
            >
          </div>

          <div class="metal-bar">
            <div class="segmented" role="group" aria-label=${t.metalLabel}>
              ${metalList.map(
                (item) => html`
                  <button
                    type="button"
                    class="seg-btn"
                    data-metal=${item.id}
                    aria-pressed=${item.id === metalId}
                    title=${`${t.metals[item.id]} (${item.cutoff} THz)`}
                    @click=${() => this.selectMetal(item.id)}
                  >
                    ${item.symbol}
                  </button>
                `,
              )}
            </div>
            <div class="cathode-specs">
              <span
                >${t.cutoff}
                <output data-readout="cutoff">${metal.cutoff} THz</output></span
              >
              <span
                >${t.workFunction}
                <output>${measured(metal.workFunction, "eV")}</output></span
              >
            </div>
          </div>

          <div class="parameters">
            ${parameters.map((key) => this.parameter(key, t))}
          </div>

          <div class="presets">
            <h3>${t.presets}</h3>
            <phy-button
              @click=${() =>
                this.change(
                  "frequency",
                  Math.max(limits.frequency.min, metal.cutoff - 50),
                )}
              >${t.belowPreset}</phy-button
            >
            <phy-button @click=${() => this.change("frequency", metal.cutoff)}
              >${t.thresholdPreset}</phy-button
            >
            <phy-button
              ?disabled=${stop === null || stop === 0}
              @click=${() => {
                if (stop !== null && stop > 0)
                  this.change("reverse", retardingSetting(stop));
              }}
              >${t.stoppingPreset}</phy-button
            >
          </div>

          <div class="tools">
            <phy-button
              @click=${() => {
                this.pause();
                this.set(normalizeSnapshot(null));
              }}
              >${t.reset}</phy-button
            >
            <phy-button @click=${this.openHelp}>${t.help}</phy-button>
            <small>${t.footerHint}</small>
          </div>
        </phy-box>

        <phy-box class="panel" role="region" aria-label=${t.apparatus}>
          <div class="panel-heading">
            <h2>${t.apparatus}</h2>
            <span class="status" data-status=${status}
              >${t.status[status]}</span
            >
          </div>

          <div class="scene">
            <div class="scene-figure">
              ${tube(
                settings,
                observation,
                meter,
                showParticles,
                showTracks,
                this.animTime,
                t,
              )}
            </div>
            <p>${t.sceneHint[status]}</p>
          </div>

          <div class="layer-controls">
            <div class="layers">
              <phy-checkbox
                .checked=${showParticles}
                @change=${(event: Event) =>
                  this.set({
                    showParticles: (event.currentTarget as CheckboxElement)
                      .checked,
                  })}
                >${t.showParticles}</phy-checkbox
              >
              <phy-checkbox
                .checked=${showTracks}
                @change=${(event: Event) =>
                  this.set({
                    showTracks: (event.currentTarget as CheckboxElement)
                      .checked,
                  })}
                >${t.showTracks}</phy-checkbox
              >
            </div>
            <div class="stage-actions">
              ${
                wavelength < 380 && settings.intensity > 0
                  ? html`<span class="uv-badge">${t.uv}</span>`
                  : nothing
              }
              <button
                type="button"
                class="mini-btn"
                data-action="toggle-anim"
                aria-pressed=${this.animating}
                @click=${() => {
                  this.animating = !this.animating;
                }}
              >
                ${this.animating ? `Ⅱ ${t.pauseAnim}` : `▶ ${t.playAnim}`}
              </button>
            </div>
          </div>

          <div class="meter">
            <div>
              <span>${t.current}</span
              ><output data-readout="current">${meter}</output>
            </div>
            <span class="mono"
              >${t.metals[metalId]} (${metal.symbol}) · Uᵣ =
              ${settings.reverse.toFixed(3)} V</span
            >
          </div>

          <div class="readouts">
            ${entries.map(
              ([key, label, value]) => html`
                <div>
                  <span>${label}</span
                  ><output data-readout=${key}>${value}</output>
                </div>
              `,
            )}
          </div>
        </phy-box>

        <phy-box
          class=${exploring ? "panel exploring" : "panel"}
          role="region"
          aria-label=${t.views}
        >
          <phy-tabs
            class="observation-tabs"
            .label=${t.views}
            .value=${view}
            .items=${[
              { value: "current", label: t.currentView },
              { value: "energy", label: t.energyView },
              { value: "well", label: t.wellView },
            ]}
            @activate=${this.selectView}
            @change=${this.selectView}
          >
            ${
              !exploring
                ? html`<div class="observation-content" slot=${view}>
                    ${
                      view === "current"
                        ? html`
                            <div class="plot">
                              ${currentChart(
                                this.plotHeight,
                                settings,
                                observation,
                                response(reference, metal.cutoff),
                                this.scrub,
                                t,
                              )}
                            </div>
                            <div class="comparison">
                              <div class="legend">
                                <span class="live"
                                  >${t.currentTrace}
                                  <output>${lightLabel(settings)}</output></span
                                >
                                <span class="reference"
                                  >${t.referenceTrace}
                                  <output data-readout="reference"
                                    >${lightLabel(reference)}</output
                                  ></span
                                >
                              </div>
                              <phy-button
                                @click=${() =>
                                  this.set({
                                    reference: {
                                      frequency: settings.frequency,
                                      intensity: settings.intensity,
                                    },
                                  })}
                                >${t.pin}</phy-button
                              >
                            </div>
                          `
                        : view === "energy"
                          ? html`
                              <div class="energy-toolbar">
                                <span class="slope-read">
                                  ${
                                    slope !== null
                                      ? html`${t.slopeFit}:
                                          <strong
                                            >${(slope * 1e3).toFixed(3)}</strong
                                          >
                                          ×10⁻³`
                                      : html`h = <strong>4.136</strong> ×10⁻³
                                          eV/THz`
                                  }
                                </span>
                                <div class="sample-btns">
                                  <button
                                    type="button"
                                    class="mini-btn"
                                    data-action="log-sample"
                                    ?disabled=${energy === null}
                                    @click=${this.logSample}
                                  >
                                    + ${t.logSample}
                                  </button>
                                  ${
                                    samples.length > 0
                                      ? html`<button
                                          type="button"
                                          class="mini-btn"
                                          data-action="clear-samples"
                                          @click=${this.clearSamples}
                                        >
                                          ${t.clearSamples}
                                        </button>`
                                      : nothing
                                  }
                                </div>
                              </div>
                              <div class="plot">
                                ${energyChart(
                                  this.plotHeight,
                                  settings,
                                  observation,
                                  samples,
                                  this.scrub,
                                  t,
                                )}
                              </div>
                            `
                          : energyWell(
                              settings,
                              observation,
                              this.selectMetal,
                              t,
                            )
                    }
                  </div>`
                : nothing
            }
          </phy-tabs>

          <phy-tabs
            class="support-tabs"
            variant="segmented"
            .label=${t.supportLabel}
            .value=${support}
            .items=${[
              { value: "formula", label: t.formulaTab },
              { value: "explore", label: t.exploreTab },
            ]}
            @change=${this.selectSupport}
          >
            <div class="support-body" slot=${support}>
              ${
                support === "formula"
                  ? html`
                      <div class="formula">
                        <phy-math .source=${formula}></phy-math>
                        <p>${formulaNote}</p>
                      </div>
                    `
                  : html`
                      <div class="explore-content">
                        <p class="panel-hint">${t.exploreHint}</p>
                        ${explorePresets.map((preset) => {
                          const copy = t.scenarios[preset.id];
                          return html`
                            <article class="explore-card">
                              <h3>${copy.title}</h3>
                              <p>${copy.detail}</p>
                              <phy-button
                                data-explore=${preset.id}
                                @click=${() => this.loadExplore(preset)}
                                >${t.loadScenario}</phy-button
                              >
                            </article>
                          `;
                        })}
                      </div>
                    `
              }
            </div>
          </phy-tabs>
        </phy-box>
      </div>
    `;
  }
}
