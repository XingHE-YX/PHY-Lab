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
import { localY, piston, pistonY } from "./components/piston";
import {
  chartWidth,
  diagram,
  energyLedger,
  pv,
  tsDiagram,
} from "./components/pv";
import { messages, type Messages } from "./locales/messages";
import {
  clamp,
  cycleEnd,
  defaults,
  explorePresets,
  limits,
  makeCycle,
  normalizeSnapshot,
  observe,
  parameterValue,
  stageSeconds,
  type CycleType,
  type ExplorePreset,
  type GasType,
  type ObservationView,
  type Parameter,
  type Settings,
  type Snapshot,
  type SupportTab,
} from "./model/carnot";
import { styles } from "./styles/desktop";

const parameters = ["hot", "cold", "ratio"] as const;
const cycleTypes: readonly CycleType[] = ["carnot", "otto", "stirling"];
const formulaByCycle: Record<CycleType, string> = {
  carnot: String.raw`\Delta U=Q-W,\quad \eta_{\mathrm{C}}=1-\frac{T_c}{T_h}`,
  otto: String.raw`\Delta U=Q-W,\quad \eta_{\mathrm{O}}=1-r^{1-\gamma}`,
  stirling: String.raw`\Delta U=Q-W,\quad \eta=\frac{W_{\mathrm{net}}}{Q_{\mathrm{in}}}`,
};
const kJ = (joules: number) =>
  `${(Math.abs(joules) < 5 ? 0 : joules / 1000).toFixed(2)} kJ`;

function readings(values: [key: string, label: string, value: string][]) {
  return values.map(
    ([key, label, value]) => html`
      <div>
        <span>${label}</span><output data-readout=${key}>${value}</output>
      </div>
    `,
  );
}

export class GasEngineExperiment extends LitElement {
  static styles = styles;
  static properties = {
    locale: { state: true },
    settings: { state: true },
    progress: { state: true },
    slow: { state: true },
    cycleType: { state: true },
    gasType: { state: true },
    showMolecules: { state: true },
    showIsotherms: { state: true },
    showFlows: { state: true },
    view: { state: true },
    support: { state: true },
    playing: { state: true },
    molTime: { state: true },
    chart: { state: true },
  };

  declare locale: Locale;
  declare private settings: Settings;
  declare private progress: number;
  declare private slow: boolean;
  declare private cycleType: CycleType;
  declare private gasType: GasType;
  declare private showMolecules: boolean;
  declare private showIsotherms: boolean;
  declare private showFlows: boolean;
  declare private view: ObservationView;
  declare private support: SupportTab;
  declare private playing: boolean;
  declare private molTime: number;
  declare private chart: ReturnType<typeof diagram>;

  private cycle = makeCycle(defaults);
  private plotHeight = 250;
  private observedPlot?: Element;
  private readonly plotObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width === 0 || height === 0) return;
    const plotHeight = clamp(
      Math.round((height * chartWidth) / width),
      176,
      400,
    );
    if (Math.abs(this.plotHeight - plotHeight) <= 1) return;
    this.plotHeight = plotHeight;
    this.chart = diagram(this.cycle, plotHeight);
  });

  private context?: ExperimentContext;
  private frame?: number;
  private lastFrame?: number;
  private reducedMotion = false;
  private drag?: {
    id: number;
    target: SVGElement;
    stage: number;
    startY: number;
    fraction: number;
    travel: number;
  };
  private readonly help = document.createElement("div");
  private dialog?: DialogHandle;

  constructor() {
    super();
    this.locale = "zh-CN";
    this.settings = { ...defaults };
    this.progress = 0;
    this.slow = false;
    this.cycleType = "carnot";
    this.gasType = "monatomic";
    this.showMolecules = true;
    this.showIsotherms = true;
    this.showFlows = true;
    this.view = "pv";
    this.support = "formula";
    this.playing = false;
    this.molTime = 0;
    this.chart = diagram(this.cycle, this.plotHeight);
    this.help.attachShadow({ mode: "open" });
  }

  initialize(context: ExperimentContext) {
    this.context = context;
    this.locale = context.locale;
    this.applySnapshot(normalizeSnapshot(context.storage.read<unknown>(null)));
  }

  private applySnapshot(snapshot: Snapshot) {
    this.cycleType = snapshot.cycleType;
    this.gasType = snapshot.gasType;
    this.configure(snapshot.settings, snapshot.cycleType, snapshot.gasType);
    this.progress = snapshot.progress;
    this.slow = snapshot.slow;
    this.showMolecules = snapshot.showMolecules;
    this.showIsotherms = snapshot.showIsotherms;
    this.showFlows = snapshot.showFlows;
    this.view = snapshot.view;
    this.support = snapshot.support;
  }

  snapshot(): Snapshot {
    return {
      settings: { ...this.settings },
      progress: this.progress,
      slow: this.slow,
      cycleType: this.cycleType,
      gasType: this.gasType,
      showMolecules: this.showMolecules,
      showIsotherms: this.showIsotherms,
      showFlows: this.showFlows,
      view: this.view,
      support: this.support,
    };
  }

  connectedCallback() {
    super.connectedCallback();
    this.reducedMotion =
      typeof window !== "undefined" &&
      window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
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
    if (changed.has("showMolecules") || changed.has("playing")) {
      this.ensureLoop();
    }
  }

  private syncPlotObserver() {
    if (!this.isConnected) return;
    const node = this.renderRoot.querySelector(".plot-wrap") ?? undefined;
    if (node === this.observedPlot) return;
    if (this.observedPlot) this.plotObserver.unobserve(this.observedPlot);
    if (node) this.plotObserver.observe(node);
    this.observedPlot = node;
  }

  private configure(
    settings: Settings,
    cycleType = this.cycleType,
    gasType = this.gasType,
  ) {
    this.settings = settings;
    this.cycleType = cycleType;
    this.gasType = gasType;
    this.cycle = makeCycle(settings, cycleType, gasType);
    this.chart = diagram(this.cycle, this.plotHeight);
  }

  private persist() {
    this.context?.storage.write(this.snapshot());
  }

  private shouldAnimate() {
    return (
      this.isConnected &&
      !document.hidden &&
      (this.playing || (this.showMolecules && !this.reducedMotion))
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

  private stopPlayback() {
    this.playing = false;
    const drag = this.drag;
    this.drag = undefined;
    if (drag?.target.hasPointerCapture(drag.id))
      drag.target.releasePointerCapture(drag.id);
    if (!this.shouldAnimate()) this.cancelLoop();
  }

  pause = () => {
    this.stopPlayback();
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

  private seek = (progress: number) => {
    this.stopPlayback();
    this.progress = clamp(progress, 0, cycleEnd);
    this.persist();
  };

  private change(key: Parameter, raw: number) {
    const value = parameterValue(key, raw);
    if (this.settings[key] === value) return;
    this.stopPlayback();
    this.configure({ ...this.settings, [key]: value });
    this.progress = 0;
    this.persist();
  }

  private setCycleType(next: CycleType) {
    if (next === this.cycleType) return;
    this.stopPlayback();
    this.configure(this.settings, next, this.gasType);
    this.progress = 0;
    this.persist();
  }

  private setGasType(next: GasType) {
    if (next === this.gasType) return;
    this.stopPlayback();
    this.configure(this.settings, this.cycleType, next);
    this.progress = 0;
    this.persist();
  }

  private loadExplore(preset: ExplorePreset) {
    this.stopPlayback();
    this.configure({ ...preset.settings }, preset.cycleType, preset.gasType);
    this.progress = preset.progress;
    this.view = preset.view;
    this.support = "formula";
    this.persist();
    void this.updateComplete.then(() => {
      (
        this.renderRoot.querySelector(".observation-tabs") as TabsElement | null
      )?.focus();
    });
  }

  private reset = () => {
    this.stopPlayback();
    this.applySnapshot(normalizeSnapshot(null));
    this.persist();
  };

  private onObservationTab = (event: Event) => {
    if (event.target !== event.currentTarget) return;
    this.view = (event.currentTarget as TabsElement).value as ObservationView;
    this.support = "formula";
    this.persist();
  };

  private onSupportTab = (event: Event) => {
    if (event.target !== event.currentTarget) return;
    this.support = (event.currentTarget as TabsElement).value as SupportTab;
    this.persist();
  };

  private tick = (now: number) => {
    this.frame = undefined;
    if (!this.shouldAnimate()) {
      this.lastFrame = undefined;
      return;
    }
    const elapsed =
      this.lastFrame === undefined ? 0 : Math.min(now - this.lastFrame, 100);
    this.lastFrame = now;

    if (this.showMolecules && !this.reducedMotion && elapsed > 0) {
      this.molTime += elapsed / 1000;
    }

    if (this.playing) {
      this.progress = Math.min(
        cycleEnd,
        this.progress +
          (elapsed * (this.slow ? 0.5 : 1)) / (1000 * stageSeconds),
      );
      if (this.progress === cycleEnd) {
        this.playing = false;
        this.persist();
      }
    }

    if (this.shouldAnimate()) {
      this.frame = requestAnimationFrame(this.tick);
    }
  };

  private togglePlayback = () => {
    if (this.playing) {
      this.pause();
      return;
    }
    this.stopPlayback();
    if (this.progress === cycleEnd) this.progress = 0;
    this.playing = true;
    this.lastFrame = undefined;
    this.ensureLoop();
  };

  private readonly handle = {
    start: (event: PointerEvent) => {
      if (event.button !== 0 || this.drag) return;
      const startY = localY(event);
      if (startY === null) return;
      this.stopPlayback();
      const { process, stage, fraction } = observe(this.cycle, this.progress);
      const travel =
        pistonY(process.end.volume, this.chart.volumeMax) -
        pistonY(process.start.volume, this.chart.volumeMax);
      if (Math.abs(travel) < 1e-3) return;
      const target = event.currentTarget as SVGElement;
      target.setPointerCapture(event.pointerId);
      this.drag = {
        id: event.pointerId,
        target,
        stage,
        startY,
        fraction,
        travel,
      };
    },
    move: (event: PointerEvent) => {
      const drag = this.drag;
      if (!drag || drag.id !== event.pointerId) return;
      const y = localY(event);
      if (y !== null)
        this.progress =
          drag.stage +
          clamp(drag.fraction + (y - drag.startY) / drag.travel, 0, 1);
    },
    end: (event: PointerEvent) => {
      if (this.drag?.id === event.pointerId) this.pause();
    },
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
    const value = this.settings[key];
    const text = `${value.toFixed(digits)} ${unit}`;
    const label =
      key === "ratio" && this.cycleType !== "carnot" ? t.ratioVolume : t[key];
    return html`
      <div class="parameter">
        <div class="control-label">
          <span>${label}</span><output>${text}</output>
        </div>
        <phy-slider
          .label=${label}
          .valueText=${text}
          .min=${min}
          .max=${max}
          .step=${step}
          .value=${value}
          @input=${(event: Event) =>
            this.change(key, (event.currentTarget as SliderElement).value)}
        ></phy-slider>
        <div class="bounds" aria-hidden="true">
          <span>${min.toFixed(digits)}</span
          ><span>${max.toFixed(digits)} ${unit}</span>
        </div>
      </div>
    `;
  }

  protected render() {
    const t = messages(this.locale);
    const observation = observe(this.cycle, this.progress);
    const phases = t.phasesByCycle[this.cycleType];
    const {
      point,
      stage,
      complete,
      heat,
      work,
      deltaU,
      heatIn,
      heatOut,
      totalWork,
      efficiency,
    } = observation;
    const progressText = `${((100 * this.progress) / cycleEnd).toFixed(1)}%`;
    const exploring = this.support === "explore";
    const entropySpan = this.cycle.maxEntropy - this.cycle.minEntropy;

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
            <span class="status">${t.cycles[this.cycleType]}</span>
          </div>

          <div class="mode-bar">
            <div
              class="segmented three"
              role="group"
              aria-label=${t.cycleLabel}
            >
              ${cycleTypes.map(
                (type) => html`
                  <button
                    type="button"
                    class="seg-btn"
                    data-cycle=${type}
                    aria-pressed=${this.cycleType === type}
                    @click=${() => this.setCycleType(type)}
                  >
                    ${t.cycles[type]}
                  </button>
                `,
              )}
            </div>
            <div class="segmented two" role="group" aria-label=${t.gasType}>
              <button
                type="button"
                class="seg-btn"
                data-gas="monatomic"
                aria-pressed=${this.gasType === "monatomic"}
                @click=${() => this.setGasType("monatomic")}
              >
                ${t.gasMonatomic}
              </button>
              <button
                type="button"
                class="seg-btn"
                data-gas="diatomic"
                aria-pressed=${this.gasType === "diatomic"}
                @click=${() => this.setGasType("diatomic")}
              >
                ${t.gasDiatomic}
              </button>
            </div>
          </div>

          <div class="parameters">
            ${parameters.map((key) => this.parameter(key, t))}
          </div>

          <div class="stages">
            <h3>${t.stages}</h3>
            <div class="stage-grid">
              ${phases.map(
                (phase, index) => html`
                  <button
                    class="stage-button"
                    data-stage=${index}
                    type="button"
                    aria-pressed=${!complete && stage === index}
                    @click=${() => this.seek(index)}
                  >
                    <span class="stage-code">${t.stageCodes[index]}</span>
                    <span class="stage-name">${phase}</span>
                  </button>
                `,
              )}
            </div>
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
            <span class="phase" data-phase=${complete ? "complete" : stage}
              >${
                complete
                  ? t.completed
                  : `${t.stageCodes[stage]} · ${phases[stage]}`
              }</span
            >
          </div>

          <div class="scene">
            <div class="scene-figure">
              ${piston(
                observation,
                this.settings,
                this.chart.volumeMax,
                this.chart.pressureMax,
                this.showMolecules,
                this.showFlows,
                this.molTime,
                this.handle,
                t,
              )}
            </div>
          </div>

          <div class="layer-controls">
            <div class="layers">
              <phy-checkbox
                .checked=${this.showMolecules}
                @change=${(event: Event) => {
                  this.showMolecules = (
                    event.currentTarget as CheckboxElement
                  ).checked;
                  this.persist();
                }}
                >${t.showMolecules}</phy-checkbox
              >
              <phy-checkbox
                .checked=${this.showIsotherms}
                @change=${(event: Event) => {
                  this.showIsotherms = (
                    event.currentTarget as CheckboxElement
                  ).checked;
                  this.persist();
                }}
                >${t.showIsotherms}</phy-checkbox
              >
              <phy-checkbox
                .checked=${this.showFlows}
                @change=${(event: Event) => {
                  this.showFlows = (
                    event.currentTarget as CheckboxElement
                  ).checked;
                  this.persist();
                }}
                >${t.showFlows}</phy-checkbox
              >
            </div>
            <span class="layer-hint">${t.drag}</span>
          </div>

          <div class="readouts state-readouts">
            ${readings([
              ["volume", t.volume, `${point.volume.toFixed(2)} L`],
              ["pressure", t.pressure, `${point.pressure.toFixed(2)} kPa`],
              [
                "temperature",
                t.temperature,
                `${point.temperature.toFixed(1)} K`,
              ],
              ["stage-heat", t.stageHeat, kJ(heat)],
              ["stage-work", t.stageWork, kJ(work)],
              ["stage-u", t.internal, kJ(deltaU)],
            ])}
          </div>

          <div class="playback">
            <div class="timeline-row">
              <span>${t.progress}</span>
              <phy-slider
                .label=${t.progress}
                .valueText=${progressText}
                .min=${0}
                .max=${cycleEnd}
                .step=${0.001}
                .value=${this.progress}
                @input=${(event: Event) =>
                  this.seek((event.currentTarget as SliderElement).value)}
              ></phy-slider>
              <output data-readout="progress">${progressText}</output>
            </div>
            <div class="transport">
              <phy-button variant="primary" @click=${this.togglePlayback}
                >${this.playing ? t.pause : t.play}</phy-button
              >
              <phy-button @click=${() => this.seek(0)}>${t.rewind}</phy-button>
              <phy-checkbox
                .checked=${this.slow}
                @change=${(event: Event) => {
                  this.slow = (event.currentTarget as CheckboxElement).checked;
                  this.persist();
                }}
                >${t.slow}</phy-checkbox
              >
            </div>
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
            .value=${this.view}
            .items=${[
              { value: "pv", label: t.diagram },
              { value: "ts", label: t.tsTab },
              { value: "energy", label: t.energyTab },
            ]}
            @activate=${this.onObservationTab}
            @change=${this.onObservationTab}
          >
            ${
              !exploring
                ? html`<div class="observation-content" slot=${this.view}>
                    ${
                      this.view === "pv"
                        ? html`
                            <div class="plot-wrap">
                              ${pv(
                                this.cycle,
                                this.settings,
                                this.chart,
                                observation,
                                this.showIsotherms,
                                this.seek,
                                t,
                              )}
                            </div>
                            <div class="summary">
                              <div class="summary-head">
                                <h3>${t.summary}</h3>
                                <small class="mono"
                                  >${t.carnotLimit}
                                  ${(this.cycle.carnotLimit * 100).toFixed(1)}%</small
                                >
                              </div>
                              <div class="readouts totals">
                                ${readings([
                                  ["heat-in", `${t.heatIn} Qᵢₙ`, kJ(heatIn)],
                                  [
                                    "heat-out",
                                    `${t.heatOut} Qₒᵤₜ`,
                                    kJ(heatOut),
                                  ],
                                  [
                                    "net-work",
                                    complete ? t.netWork : t.workSoFar,
                                    kJ(totalWork),
                                  ],
                                  [
                                    "efficiency",
                                    t.efficiency,
                                    efficiency === null
                                      ? "—"
                                      : `${(efficiency * 100).toFixed(1)}%`,
                                  ],
                                ])}
                              </div>
                            </div>
                          `
                        : this.view === "ts"
                          ? html`
                              <div class="plot-wrap">
                                ${tsDiagram(
                                  this.cycle,
                                  this.plotHeight,
                                  observation,
                                  this.seek,
                                  t,
                                )}
                              </div>
                              <div class="ts-summary">
                                <div class="ts-metrics">
                                  <span
                                    >${t.entropySpan}:
                                    <strong
                                      >${entropySpan.toFixed(2)} J/K</strong
                                    ></span
                                  >
                                  <span
                                    >${t.efficiency}:
                                    <strong
                                      >${(
                                        this.cycle.fullEfficiency * 100
                                      ).toFixed(1)}%</strong
                                    ></span
                                  >
                                </div>
                                <p class="panel-hint">${t.tsNote}</p>
                              </div>
                            `
                          : energyLedger(this.cycle, observation, this.seek, t)
                    }
                  </div>`
                : nothing
            }
          </phy-tabs>

          <phy-tabs
            class="support-tabs"
            variant="segmented"
            .label=${t.supportLabel}
            .value=${this.support}
            .items=${[
              { value: "formula", label: t.formulaTab },
              { value: "explore", label: t.exploreTab },
            ]}
            @change=${this.onSupportTab}
          >
            <div class="support-body" slot=${this.support}>
              ${
                this.support === "formula"
                  ? html`
                      <div class="formula">
                        <phy-math
                          .source=${formulaByCycle[this.cycleType]}
                        ></phy-math>
                        <p>${complete ? t.closed : t.incomplete}</p>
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
