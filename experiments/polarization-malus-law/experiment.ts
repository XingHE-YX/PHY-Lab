import { html, LitElement, nothing, render, type PropertyValues } from "lit";
import type {
  ExperimentContext,
  Locale,
} from "../../src/infra/platform/protocols/v2";
import type { DialogHandle } from "../../src/infra/platform/protocols/v2/api/dialog";
import type { SliderElement } from "../../src/infra/platform/protocols/v2/components";
import { chartWidth, curve } from "./components/curve";
import { opticalPath, pointerDirection } from "./components/optical-path";
import { messages } from "./locales/messages";
import {
  angleRange,
  angleValue,
  clampAngle,
  comparisonAngles,
  defaultAngle,
  normalizeSnapshot,
  rotationDelta,
  transmission,
  type Snapshot,
} from "./model/malus";
import { styles } from "./styles/workbench";

const formula = String.raw`\frac{I}{I_0}=\cos^2\theta,\qquad \frac{|E|}{E_0}=|\cos\theta|`;

export class PolarizationExperiment extends LitElement {
  static styles = styles;
  static properties = {
    locale: { state: true },
    angle: { state: true },
    chartHeight: { state: true },
  };
  declare locale: Locale;
  declare private angle: number;
  declare private chartHeight: number;
  private context?: ExperimentContext;
  private drag?: {
    id: number;
    target: SVGElement;
    direction: number;
    angle: number;
  };
  private readonly help = document.createElement("div");
  private dialog?: DialogHandle;
  private readonly chartObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width > 0)
      this.chartHeight = Math.max(
        165,
        Math.round((height * chartWidth) / width),
      );
  });

  constructor() {
    super();
    this.locale = "zh-CN";
    this.angle = defaultAngle;
    this.chartHeight = 260;
    this.help.attachShadow({ mode: "open" });
  }

  initialize(context: ExperimentContext) {
    this.context = context;
    this.locale = context.locale;
    this.angle = normalizeSnapshot(context.storage.read<unknown>(null)).angle;
  }

  snapshot(): Snapshot {
    return { angle: this.angle };
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.onVisibility);
    window.addEventListener("pagehide", this.pause);
    void this.updateComplete.then(() => {
      const frame = this.renderRoot.querySelector(".chart");
      if (frame && this.isConnected) this.chartObserver.observe(frame);
    });
  }

  disconnectedCallback() {
    this.pause();
    this.dialog?.close();
    this.chartObserver.disconnect();
    render(nothing, this.help.shadowRoot!);
    document.removeEventListener("visibilitychange", this.onVisibility);
    window.removeEventListener("pagehide", this.pause);
    super.disconnectedCallback();
  }

  protected updated(changed: PropertyValues) {
    if (this.dialog && changed.has("locale")) this.updateHelp();
  }

  pause = () => {
    const drag = this.drag;
    this.drag = undefined;
    if (drag?.target.hasPointerCapture(drag.id))
      drag.target.releasePointerCapture(drag.id);
    this.persist();
  };

  private onVisibility = () => {
    if (document.hidden) this.pause();
  };

  private persist() {
    this.context?.storage.write(this.snapshot());
  }

  private setAngle(raw: number, save = true) {
    const angle = angleValue(raw);
    if (angle === this.angle) return;
    this.angle = angle;
    if (save) this.persist();
  }

  private readonly rotation = {
    start: (event: PointerEvent) => {
      if (this.drag || event.button !== 0) return;
      const direction = pointerDirection(event);
      if (direction === null) return;
      const target = event.currentTarget as SVGElement;
      target.setPointerCapture(event.pointerId);
      this.drag = { id: event.pointerId, target, direction, angle: this.angle };
    },
    move: (event: PointerEvent) => {
      const drag = this.drag;
      if (!drag || drag.id !== event.pointerId) return;
      const direction = pointerDirection(event);
      if (direction === null) return;
      drag.angle = clampAngle(
        drag.angle + rotationDelta(drag.direction, direction),
      );
      drag.direction = direction;
      this.setAngle(drag.angle, false);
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
    const { angle } = this;
    const { intensity, amplitude } = transmission(angle);
    const angleText = `${angle}°`;
    return html`
      <header class="heading"><h1>${t.title}</h1></header>
      <div class="workbench">
        <phy-box class="panel" role="region" aria-label=${t.settings}>
          <div class="panel-header"><h2>${t.settings}</h2></div>
          <div class="controls">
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
              @input=${(event: Event) => this.setAngle((event.currentTarget as SliderElement).value)}
            ></phy-slider>
            <div class="limits" aria-hidden="true">
              <span>0°</span><span>90°</span><span>180°</span>
            </div>
          </div>
          <div class="comparisons">
            <h3>${t.compare}</h3>
            ${comparisonAngles.map(
              (value) => html`
                <button
                  type="button"
                  class="comparison"
                  data-comparison=${value}
                  aria-pressed=${angle === value}
                  @click=${() => this.setAngle(value)}
                >
                  <span class="case"
                    ><strong>${t.cases[value]}</strong
                    ><small>${t.effects[value]}</small></span
                  >
                  <span class="percentage"
                    >${(100 * transmission(value).intensity).toFixed(0)}%</span
                  >
                </button>
              `,
            )}
          </div>
          <div class="tools">
            <phy-button @click=${() => this.setAngle(defaultAngle)}
              >${t.reset}</phy-button
            >
            <phy-button @click=${this.openHelp}>${t.help}</phy-button>
          </div>
        </phy-box>

        <phy-box class="panel" role="region" aria-label=${t.setup}>
          <div class="panel-header">
            <h2>${t.setup}</h2>
            <span>${t.faceView}</span>
          </div>
          <div class="stage">
            <div class="stage-figure">
              ${opticalPath(angle, intensity, this.rotation, t)}
            </div>
            <p>${t.drag}</p>
          </div>
          <div class="readouts">
            <div>
              <span>${t.transmission}</span>
              <output data-readout="intensity"
                >${(100 * intensity).toFixed(2)}%</output
              >
            </div>
            <div>
              <span>${t.amplitude}</span>
              <output data-readout="amplitude">${amplitude.toFixed(3)}</output>
            </div>
          </div>
        </phy-box>

        <phy-box class="panel" role="region" aria-label=${t.curve}>
          <div class="panel-header"><h2>${t.curve}</h2></div>
          <div class="chart-wrap">
            <div class="chart">
              ${curve(this.chartHeight, angle, intensity, t)}
            </div>
          </div>
          <div class="formula">
            <phy-math .source=${formula}></phy-math>
            <p>${t.reference}</p>
          </div>
        </phy-box>
      </div>
    `;
  }
}
