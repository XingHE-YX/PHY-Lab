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
import { chartWidth, curve, vectorView } from "./components/curve";
import {
  filterGeometry,
  opticalPath,
  pointerDirection,
  type RotatableFilter,
} from "./components/optical-path";
import { messages } from "./locales/messages";
import {
  angleRange,
  angleValue,
  clampAngle,
  comparisonAngles,
  evaluateSystem,
  explorePresets,
  maxSamples,
  normalizeSnapshot,
  quickAngles,
  rotationDelta,
  transmission,
  type ExplorePreset,
  type Snapshot,
  type SourceType,
} from "./model/malus";
import { styles } from "./styles/workbench";

const formulaTwo = String.raw`\frac{I}{I_0}=\cos^2\theta,\qquad \frac{|E|}{E_0}=|\cos\theta|`;
const formulaTwoUnpol = String.raw`\frac{I}{I_{\text{in}}}=\frac{1}{2}\cos^2\theta,\qquad I_0=\frac{1}{2}I_{\text{in}}`;
const formulaThree = String.raw`\frac{I}{I_0}=\cos^2\theta_2\,\cos^2(\theta-\theta_2)`;
const formulaThreeUnpol = String.raw`\frac{I}{I_{\text{in}}}=\frac{1}{2}\cos^2\theta_2\,\cos^2(\theta-\theta_2)`;

export class PolarizationExperiment extends LitElement {
  static styles = styles;
  static properties = {
    locale: { state: true },
    data: { state: true },
    chartHeight: { state: true },
    playingWave: { state: true },
    sweeping: { state: true },
    wavePhase: { state: true },
  };

  declare locale: Locale;
  declare private data: Snapshot;
  declare private chartHeight: number;
  declare private playingWave: boolean;
  declare private sweeping: boolean;
  declare private wavePhase: number;

  private context?: ExperimentContext;
  private drag?: {
    id: number;
    target: SVGElement;
    filter: RotatableFilter;
    direction: number;
    angle: number;
  };
  private curveDrag?: { id: number; target: SVGElement };
  private observedChart?: Element;
  private frame = 0;
  private lastTime = 0;
  private sweepFloat = 45;
  private readonly help = document.createElement("div");
  private dialog?: DialogHandle;
  private readonly chartObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width > 0 && height > 0) {
      const next = Math.max(164, Math.round((height * chartWidth) / width));
      if (Math.abs(next - this.chartHeight) > 1) this.chartHeight = next;
    }
  });

  constructor() {
    super();
    this.locale = "zh-CN";
    this.data = normalizeSnapshot(null);
    this.chartHeight = 230;
    this.playingWave = false;
    this.sweeping = false;
    this.wavePhase = 0;
    this.help.attachShadow({ mode: "open" });
  }

  initialize(context: ExperimentContext) {
    this.context = context;
    this.locale = context.locale;
    this.data = normalizeSnapshot(context.storage.read<unknown>(null));
    this.sweepFloat = this.data.angle;
  }

  snapshot(): Snapshot {
    return { ...this.data, samples: [...this.data.samples] };
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.onVisibility);
    window.addEventListener("pagehide", this.pause);
  }

  disconnectedCallback() {
    this.pause();
    this.dialog?.close();
    this.chartObserver.disconnect();
    this.observedChart = undefined;
    render(nothing, this.help.shadowRoot!);
    document.removeEventListener("visibilitychange", this.onVisibility);
    window.removeEventListener("pagehide", this.pause);
    super.disconnectedCallback();
  }

  protected updated(changed: PropertyValues) {
    if (this.dialog && changed.has("locale")) this.updateHelp();
    this.syncChartObserver();
  }

  private syncChartObserver() {
    if (!this.isConnected) return;
    const node = this.renderRoot.querySelector(".chart") ?? undefined;
    if (node === this.observedChart) return;
    if (this.observedChart) this.chartObserver.unobserve(this.observedChart);
    if (node) this.chartObserver.observe(node);
    this.observedChart = node;
  }

  private stopAnimation() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.lastTime = 0;
    this.playingWave = false;
    this.sweeping = false;
  }

  private ensureLoop() {
    if (this.frame || (!this.playingWave && !this.sweeping)) return;
    this.lastTime = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    if ((!this.playingWave && !this.sweeping) || !this.isConnected) return;
    if (this.lastTime > 0) {
      const dt = Math.min(0.08, (now - this.lastTime) / 1000);
      if (this.playingWave) {
        this.wavePhase = (this.wavePhase + dt * 4.5) % (Math.PI * 2);
      }
      if (this.sweeping) {
        this.sweepFloat = (this.sweepFloat + dt * 24) % (angleRange.max + 1);
        const nextAngle = Math.round(clampAngle(this.sweepFloat));
        if (nextAngle !== this.data.angle) {
          this.data = { ...this.data, angle: nextAngle };
        }
      }
    }
    this.lastTime = now;
    this.frame = requestAnimationFrame(this.tick);
  };

  pause = () => {
    const drag = this.drag;
    this.drag = undefined;
    if (drag?.target.hasPointerCapture(drag.id))
      drag.target.releasePointerCapture(drag.id);
    const curveDrag = this.curveDrag;
    this.curveDrag = undefined;
    if (curveDrag?.target.hasPointerCapture(curveDrag.id))
      curveDrag.target.releasePointerCapture(curveDrag.id);
    this.stopAnimation();
    this.persist();
  };

  private onVisibility = () => {
    if (document.hidden) this.pause();
  };

  private persist() {
    this.context?.storage.write(this.snapshot());
  }

  private set(patch: Partial<Snapshot>, save = true) {
    this.data = { ...this.data, ...patch };
    if (patch.angle !== undefined) this.sweepFloat = this.data.angle;
    if (save) this.persist();
  }

  private setAngle(raw: number, save = true) {
    const angle = angleValue(raw, this.data.angle);
    if (this.sweeping) {
      this.sweeping = false;
      if (!this.playingWave) {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
      }
    }
    if (angle === this.data.angle) return;
    this.set({ angle }, save);
  }

  private setMiddleAngle(raw: number, save = true) {
    const middleAngle = angleValue(raw, this.data.middleAngle);
    if (middleAngle === this.data.middleAngle) return;
    this.set({ middleAngle }, save);
  }

  private toggleWave = () => {
    this.playingWave = !this.playingWave;
    if (this.playingWave) {
      if (!this.data.showWave) this.set({ showWave: true });
      this.ensureLoop();
    } else if (!this.sweeping) {
      cancelAnimationFrame(this.frame);
      this.frame = 0;
    }
  };

  private toggleSweep = () => {
    this.sweeping = !this.sweeping;
    if (this.sweeping) {
      this.sweepFloat = this.data.angle;
      this.ensureLoop();
    } else {
      if (!this.playingWave) {
        cancelAnimationFrame(this.frame);
        this.frame = 0;
      }
      this.persist();
    }
  };

  private recordSample = () => {
    const current = this.data.angle;
    if (this.data.samples.includes(current)) return;
    const next = [...this.data.samples, current].slice(-maxSamples);
    this.set({ samples: next });
  };

  private clearSamples = () => {
    if (this.data.samples.length === 0) return;
    this.set({ samples: [] });
  };

  private loadExplore(preset: ExplorePreset) {
    this.stopAnimation();
    this.set({
      source: preset.source,
      middleEnabled: preset.middleEnabled,
      middleAngle: preset.middleAngle,
      angle: preset.angle,
      observation: preset.observation,
      support: "formula",
    });
    void this.updateComplete.then(() => {
      (
        this.renderRoot.querySelector(".observation-tabs") as TabsElement | null
      )?.focus();
    });
  }

  private onObservationTab = (event: Event) => {
    if (event.target !== event.currentTarget) return;
    const observation = (event.currentTarget as TabsElement)
      .value as Snapshot["observation"];
    this.set({ observation, support: "formula" });
  };

  private onSupportTab = (event: Event) => {
    if (event.target !== event.currentTarget) return;
    const support = (event.currentTarget as TabsElement)
      .value as Snapshot["support"];
    this.set({ support });
  };

  private readonly rotation = {
    start: (event: PointerEvent, filter: RotatableFilter) => {
      if (this.drag || event.button !== 0) return;
      const geom = filterGeometry(this.data.middleEnabled);
      const center = filter === "middle" ? geom.p2 : geom.analyzer;
      if (!center) return;
      const direction = pointerDirection(event, center);
      if (direction === null) return;
      const target = event.currentTarget as SVGElement;
      target.setPointerCapture(event.pointerId);
      const startAngle =
        filter === "middle" ? this.data.middleAngle : this.data.angle;
      this.drag = {
        id: event.pointerId,
        target,
        filter,
        direction,
        angle: startAngle,
      };
    },
    move: (event: PointerEvent) => {
      const drag = this.drag;
      if (!drag || drag.id !== event.pointerId) return;
      const geom = filterGeometry(this.data.middleEnabled);
      const center = drag.filter === "middle" ? geom.p2 : geom.analyzer;
      if (!center) return;
      const direction = pointerDirection(event, center);
      if (direction === null) return;
      drag.angle = clampAngle(
        drag.angle + rotationDelta(drag.direction, direction),
      );
      drag.direction = direction;
      if (drag.filter === "middle") this.setMiddleAngle(drag.angle, false);
      else this.setAngle(drag.angle, false);
    },
    end: (event: PointerEvent) => {
      if (this.drag?.id === event.pointerId) {
        const drag = this.drag;
        this.drag = undefined;
        if (drag.target.hasPointerCapture(drag.id))
          drag.target.releasePointerCapture(drag.id);
        this.persist();
      }
    },
  };

  private readonly curveScrub = {
    start: (event: PointerEvent, angle: number | null) => {
      if (event.button !== 0 || this.curveDrag || angle === null) return;
      const target = event.currentTarget as SVGElement;
      target.setPointerCapture(event.pointerId);
      this.curveDrag = { id: event.pointerId, target };
      this.setAngle(angle, false);
    },
    move: (event: PointerEvent, angle: number | null) => {
      if (this.curveDrag?.id === event.pointerId && angle !== null)
        this.setAngle(angle, false);
    },
    end: (event: PointerEvent) => {
      if (this.curveDrag?.id === event.pointerId) {
        const drag = this.curveDrag;
        this.curveDrag = undefined;
        if (drag.target.hasPointerCapture(drag.id))
          drag.target.releasePointerCapture(drag.id);
        this.persist();
      }
    },
  };

  private reset = () => {
    this.stopAnimation();
    this.wavePhase = 0;
    this.set(normalizeSnapshot(null));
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
          }
        </style>
        ${t.helpBody.map((paragraph) => html`<p>${paragraph}</p>`)}`,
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
      width: "md",
      returnFocus: event.currentTarget as HTMLElement,
    });
    this.dialog = dialog;
    void dialog.closed.then(() => {
      if (this.dialog === dialog) this.dialog = undefined;
    });
  };

  protected render() {
    const t = messages(this.locale);
    const {
      angle,
      source,
      middleEnabled,
      middleAngle,
      showWave,
      showGuides,
      observation,
      support,
      samples,
    } = this.data;

    const state = evaluateSystem(angle, source, middleEnabled, middleAngle);
    const angleText = `${angle}°`;
    const middleText = `${middleAngle}°`;
    const exploring = support === "explore";

    const isParadox = middleEnabled && angle === 90 && state.intensity > 0.005;
    const regimeText = isParadox
      ? t.regimeParadox
      : state.intensity <= 1e-6
        ? t.regimeExtinction
        : state.intensity >= 1 - 1e-6
          ? t.regimeFull
          : Math.abs(state.intensity - 0.5) < 0.015
            ? t.regimeHalf
            : t.regimePartial;

    const activeFormula = middleEnabled
      ? source === "unpolarized"
        ? formulaThreeUnpol
        : formulaThree
      : source === "unpolarized"
        ? formulaTwoUnpol
        : formulaTwo;

    const formulaNote = middleEnabled
      ? t.referenceThree
      : source === "unpolarized"
        ? t.referenceUnpolarized
        : t.reference;

    const setSource = (next: SourceType) => {
      if (next !== source) this.set({ source: next });
    };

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
          <div class="panel-header">
            <h2>${t.settings}</h2>
            <span class=${middleEnabled ? "status three" : "status"}
              >${middleEnabled ? t.modeThree : t.modeTwo}</span
            >
          </div>

          <div class="source-bar">
            <span class="section-label">${t.sourceLabel}</span>
            <div class="segmented" role="group" aria-label=${t.sourceLabel}>
              <button
                type="button"
                class="seg-btn"
                data-source="polarized"
                aria-pressed=${source === "polarized"}
                @click=${() => setSource("polarized")}
              >
                ${t.sourcePolarized}
              </button>
              <button
                type="button"
                class="seg-btn"
                data-source="unpolarized"
                aria-pressed=${source === "unpolarized"}
                @click=${() => setSource("unpolarized")}
              >
                ${t.sourceUnpolarized}
              </button>
            </div>
          </div>

          <div class="controls">
            <div class="slider-block">
              <div class="control-label">
                <span>${t.angle}</span
                ><output data-readout="angle">${angleText}</output>
              </div>
              <phy-slider
                .label=${t.angle}
                .valueText=${angleText}
                .value=${angle}
                .min=${angleRange.min}
                .max=${angleRange.max}
                .step=${angleRange.step}
                @input=${(event: Event) =>
                  this.setAngle((event.currentTarget as SliderElement).value)}
              ></phy-slider>
              <div class="limits" aria-hidden="true">
                <span>0°</span><span>90°</span><span>180°</span>
              </div>
            </div>

            <div class="middle-toggle">
              <phy-checkbox
                .checked=${middleEnabled}
                @change=${(event: Event) =>
                  this.set({
                    middleEnabled: (event.currentTarget as CheckboxElement)
                      .checked,
                  })}
                >${t.middleToggle}</phy-checkbox
              >
            </div>

            ${
              middleEnabled
                ? html`<div class="slider-block">
                    <div class="control-label">
                      <span>${t.middleAngle}</span
                      ><output class="middle-val" data-readout="middle-angle"
                        >${middleText}</output
                      >
                    </div>
                    <phy-slider
                      .label=${t.middleAngle}
                      .valueText=${middleText}
                      .value=${middleAngle}
                      .min=${angleRange.min}
                      .max=${angleRange.max}
                      .step=${angleRange.step}
                      @input=${(event: Event) =>
                        this.setMiddleAngle(
                          (event.currentTarget as SliderElement).value,
                        )}
                    ></phy-slider>
                  </div>`
                : nothing
            }
          </div>

          <div class="comparisons">
            <h3>${t.compare}</h3>
            ${comparisonAngles.map((value) => {
              const ratio = evaluateSystem(
                value,
                source,
                middleEnabled,
                middleAngle,
              ).totalIntensity;
              return html`
                <button
                  type="button"
                  class="comparison"
                  data-comparison=${value}
                  aria-pressed=${angle === value}
                  @click=${() => this.setAngle(value)}
                >
                  <span class="case"
                    ><strong>${t.cases[value]}</strong>${
                      middleEnabled
                        ? nothing
                        : html`<small>${t.effects[value]}</small>`
                    }</span
                  >
                  <span class="percentage">${(100 * ratio).toFixed(0)}%</span>
                </button>
              `;
            })}
          </div>

          <div class="tools">
            <phy-button @click=${this.reset}>${t.reset}</phy-button>
            <phy-button @click=${this.openHelp}>${t.help}</phy-button>
            <small>${t.footerHint}</small>
          </div>
        </phy-box>

        <phy-box class="panel" role="region" aria-label=${t.setup}>
          <div class="panel-header">
            <h2>${t.setup}</h2>
            <small class="mono"
              >θ =
              ${angle}°${middleEnabled ? ` · θ₂ = ${middleAngle}°` : ""}</small
            >
          </div>

          <div class="stage">
            <div class="stage-figure">
              ${opticalPath(
                state,
                showWave,
                showGuides,
                this.wavePhase,
                this.rotation,
                t,
              )}
            </div>
          </div>

          <div class="layer-controls">
            <div class="layers">
              <phy-checkbox
                .checked=${showWave}
                @change=${(event: Event) =>
                  this.set({
                    showWave: (event.currentTarget as CheckboxElement).checked,
                  })}
                >${t.showWave}</phy-checkbox
              >
              <phy-checkbox
                .checked=${showGuides}
                @change=${(event: Event) =>
                  this.set({
                    showGuides: (event.currentTarget as CheckboxElement)
                      .checked,
                  })}
                >${t.showGuides}</phy-checkbox
              >
            </div>
            <div class="stage-actions">
              <button
                type="button"
                class="mini-btn"
                data-action="play-wave"
                aria-pressed=${this.playingWave}
                @click=${this.toggleWave}
              >
                ${this.playingWave ? `Ⅱ ${t.pauseWave}` : `▶ ${t.playWave}`}
              </button>
              <button
                type="button"
                class="mini-btn"
                data-action="sweep"
                aria-pressed=${this.sweeping}
                @click=${this.toggleSweep}
              >
                ${this.sweeping ? `■ ${t.stopSweep}` : `↻ ${t.sweep}`}
              </button>
            </div>
          </div>

          <div class="readouts">
            <div class="readout primary">
              <span
                >${
                  source === "unpolarized"
                    ? t.transmissionNatural
                    : t.transmission
                }</span
              >
              <output data-readout="intensity"
                >${(100 * state.totalIntensity).toFixed(2)}%</output
              >
            </div>
            <div class="readout">
              <span>${t.amplitude}</span>
              <output data-readout="amplitude"
                >${state.amplitude.toFixed(3)}</output
              >
            </div>
            <div class="readout">
              <span>${t.absorbed}</span>
              <output data-readout="absorbed"
                >${(100 * state.absorbed).toFixed(2)}%</output
              >
            </div>
            <div
              class=${isParadox ? "readout regime paradox" : "readout regime"}
            >
              <span>${t.regimeLabel}</span>
              <output data-readout="regime">${regimeText}</output>
            </div>
          </div>

          <div class="angle-shortcuts" role="group" aria-label=${t.angle}>
            ${quickAngles.map(
              (deg) => html`
                <button
                  type="button"
                  class="angle-pill"
                  data-quick-angle=${deg}
                  aria-pressed=${angle === deg}
                  @click=${() => this.setAngle(deg)}
                >
                  ${deg}°
                </button>
              `,
            )}
          </div>
        </phy-box>

        <phy-box
          class=${exploring ? "panel exploring" : "panel"}
          role="region"
          aria-label=${t.observe}
        >
          <phy-tabs
            class="observation-tabs"
            .label=${t.observe}
            .value=${observation}
            .items=${[
              { value: "curve", label: t.curve },
              { value: "vector", label: t.vectorTab },
            ]}
            @activate=${this.onObservationTab}
            @change=${this.onObservationTab}
          >
            ${
              !exploring
                ? html`<div class="observation-content" slot=${observation}>
                    ${
                      observation === "curve"
                        ? html`
                            <div class="chart-wrap">
                              <div class="chart-toolbar">
                                <div class="legend">
                                  <span class="actual">${t.actualCurve}</span>
                                  ${
                                    middleEnabled
                                      ? html`<span class="baseline"
                                          >${t.baselineCurve}</span
                                        >`
                                      : nothing
                                  }
                                </div>
                                <div class="sample-actions">
                                  <button
                                    type="button"
                                    class="mini-btn"
                                    data-action="record-sample"
                                    @click=${this.recordSample}
                                  >
                                    + ${t.recordSample}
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
                              <div class="chart">
                                ${curve(
                                  this.chartHeight,
                                  state,
                                  samples,
                                  this.curveScrub,
                                  t,
                                )}
                              </div>
                              <p class="panel-hint">${t.curveHint}</p>
                            </div>
                          `
                        : vectorView(state, t)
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
            @change=${this.onSupportTab}
          >
            <div class="support-body" slot=${support}>
              ${
                support === "formula"
                  ? html`
                      <div class="formula">
                        <phy-math .source=${activeFormula}></phy-math>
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
