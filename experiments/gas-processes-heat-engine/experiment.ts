import { html, LitElement, nothing, render, type PropertyValues } from "lit";
import type {
  ExperimentContext,
  Locale,
} from "../../src/infra/platform/protocols/v2";
import type { DialogHandle } from "../../src/infra/platform/protocols/v2/api/dialog";
import type {
  CheckboxElement,
  SliderElement,
} from "../../src/infra/platform/protocols/v2/components";
import { localY, piston, pistonY } from "./components/piston";
import { chartWidth, diagram, pv } from "./components/pv";
import { messages, type Messages } from "./locales/messages";
import {
  clamp,
  cycleEnd,
  defaults,
  limits,
  makeCycle,
  normalizeSnapshot,
  observe,
  parameterValue,
  stageSeconds,
  type Parameter,
  type Settings,
  type Snapshot,
} from "./model/carnot";
import { styles } from "./styles/desktop";

const parameters = ["hot", "cold", "ratio"] as const;
const formula = String.raw`\Delta U=Q-W,\quad \eta=\frac{W_{\mathrm{net}}}{Q_{\mathrm{in}}}`;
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
    playing: { state: true },
    chart: { state: true },
  };
  declare locale: Locale;
  declare private settings: Settings;
  declare private progress: number;
  declare private slow: boolean;
  declare private playing: boolean;
  declare private chart: ReturnType<typeof diagram>;
  private cycle = makeCycle(defaults);
  private plotHeight = 281;
  private readonly plotObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width === 0 || height === 0) return;
    const plotHeight = clamp(
      Math.round((height * chartWidth) / width),
      210,
      420,
    );
    if (this.plotHeight === plotHeight) return;
    this.plotHeight = plotHeight;
    this.chart = diagram(this.cycle, plotHeight);
  });
  private context?: ExperimentContext;
  private frame?: number;
  private lastFrame?: number;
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
    this.playing = false;
    this.chart = diagram(this.cycle, this.plotHeight);
    this.help.attachShadow({ mode: "open" });
  }

  initialize(context: ExperimentContext) {
    this.context = context;
    this.locale = context.locale;
    const snapshot = normalizeSnapshot(context.storage.read<unknown>(null));
    this.configure(snapshot.settings);
    this.progress = snapshot.progress;
    this.slow = snapshot.slow;
  }

  snapshot(): Snapshot {
    return {
      settings: { ...this.settings },
      progress: this.progress,
      slow: this.slow,
    };
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.onVisibility);
    window.addEventListener("pagehide", this.pause);
    void this.updateComplete.then(() => {
      const frame = this.renderRoot.querySelector(".plot-wrap");
      if (frame && this.isConnected) this.plotObserver.observe(frame);
    });
  }

  disconnectedCallback() {
    this.pause();
    this.dialog?.close();
    this.plotObserver.disconnect();
    render(nothing, this.help.shadowRoot!);
    document.removeEventListener("visibilitychange", this.onVisibility);
    window.removeEventListener("pagehide", this.pause);
    super.disconnectedCallback();
  }

  protected updated(changed: PropertyValues) {
    if (this.dialog && changed.has("locale")) this.updateHelp();
  }

  private configure(settings: Settings) {
    this.settings = settings;
    this.cycle = makeCycle(settings);
    this.chart = diagram(this.cycle, this.plotHeight);
  }

  private persist() {
    this.context?.storage.write(this.snapshot());
  }

  private stop() {
    this.playing = false;
    if (this.frame !== undefined) cancelAnimationFrame(this.frame);
    this.frame = undefined;
    this.lastFrame = undefined;
    const drag = this.drag;
    this.drag = undefined;
    if (drag?.target.hasPointerCapture(drag.id))
      drag.target.releasePointerCapture(drag.id);
  }

  pause = () => {
    this.stop();
    this.persist();
  };

  private onVisibility = () => {
    if (document.hidden) this.pause();
  };

  private seek(progress: number) {
    this.stop();
    this.progress = clamp(progress, 0, cycleEnd);
    this.persist();
  }

  private change(key: Parameter, raw: number) {
    const value = parameterValue(key, raw);
    if (this.settings[key] === value) return;
    this.stop();
    this.configure({ ...this.settings, [key]: value });
    this.progress = 0;
    this.persist();
  }

  private tick = (now: number) => {
    if (!this.playing) return;
    const elapsed =
      this.lastFrame === undefined ? 0 : Math.min(now - this.lastFrame, 100);
    this.lastFrame = now;
    this.progress = Math.min(
      cycleEnd,
      this.progress + (elapsed * (this.slow ? 0.5 : 1)) / (1000 * stageSeconds),
    );
    if (this.progress === cycleEnd) this.pause();
    else this.frame = requestAnimationFrame(this.tick);
  };

  private togglePlayback = () => {
    if (this.playing) {
      this.pause();
      return;
    }
    this.stop();
    if (this.progress === cycleEnd) this.progress = 0;
    this.playing = true;
    this.frame = requestAnimationFrame(this.tick);
  };

  private readonly handle = {
    start: (event: PointerEvent) => {
      if (event.button !== 0 || this.drag) return;
      const startY = localY(event);
      if (startY === null) return;
      this.stop();
      const { process, stage, fraction } = observe(this.cycle, this.progress);
      const travel =
        pistonY(process.end.volume, this.chart.volumeMax) -
        pistonY(process.start.volume, this.chart.volumeMax);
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
    return html`
      <div class="parameter">
        <div class="control-label">
          <span>${t[key]}</span><output>${text}</output>
        </div>
        <phy-slider
          .label=${t[key]}
          .valueText=${text}
          .min=${min}
          .max=${max}
          .step=${step}
          .value=${value}
          @input=${(event: Event) => this.change(key, (event.currentTarget as SliderElement).value)}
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
    return html`
      <header class="heading">
        <h1>${t.title}</h1>
        <span>${t.model}</span>
      </header>
      <div class="workbench">
        <phy-box class="panel" role="region" aria-label=${t.settings}>
          <div class="panel-header"><h2>${t.settings}</h2></div>
          <div class="parameters">
            ${parameters.map((key) => this.parameter(key, t))}
          </div>
          <div class="stages">
            <h3>${t.stages}</h3>
            ${t.phases.map(
              (phase, index) => html`
                <button
                  class="stage-button"
                  data-stage=${index}
                  type="button"
                  aria-pressed=${!complete && stage === index}
                  @click=${() => this.seek(index)}
                >
                  <span class="stage-code">${t.stageCodes[index]}</span>${phase}
                </button>
              `,
            )}
          </div>
          <div class="tools">
            <phy-button @click=${this.openHelp}>${t.help}</phy-button>
          </div>
        </phy-box>
        <phy-box class="panel" role="region" aria-label=${t.setup}>
          <div class="panel-header">
            <h2>${t.setup}</h2>
            <span class="phase" data-phase=${complete ? "complete" : stage}
              >${complete ? t.completed : `${t.stageCodes[stage]} · ${t.phases[stage]}`}</span
            >
          </div>
          <div class="scene">
            <div class="scene-figure">
              ${piston(observation, this.settings, this.chart.volumeMax, this.handle, t)}
            </div>
            <p>${t.drag}</p>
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
            <div class="control-label">
              <span>${t.progress}</span
              ><output data-readout="progress">${progressText}</output>
            </div>
            <phy-slider
              .label=${t.progress}
              .valueText=${progressText}
              .min=${0}
              .max=${cycleEnd}
              .step=${0.001}
              .value=${this.progress}
              @input=${(event: Event) => this.seek((event.currentTarget as SliderElement).value)}
            ></phy-slider>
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
        <phy-box class="panel" role="region" aria-label=${t.diagram}>
          <div class="panel-header"><h2>${t.diagram}</h2></div>
          <div class="plot-wrap">
            ${pv(this.cycle, this.chart, observation, t)}
          </div>
          <div class="summary">
            <h3>${t.summary}</h3>
            <div class="readouts totals">
              ${readings([
                ["heat-in", `${t.heatIn} Qᵢₙ`, kJ(heatIn)],
                ["heat-out", `${t.heatOut} Qₒᵤₜ`, kJ(heatOut)],
                ["net-work", complete ? t.netWork : t.workSoFar, kJ(totalWork)],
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
          <div class="formula">
            <phy-math .source=${formula}></phy-math>
            <p>${complete ? t.closed : t.incomplete}</p>
          </div>
        </phy-box>
      </div>
    `;
  }
}
