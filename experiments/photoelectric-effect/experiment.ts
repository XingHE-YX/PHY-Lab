import { html, LitElement, nothing, render, type PropertyValues } from "lit";
import { ref } from "lit/directives/ref.js";
import type {
  ExperimentContext,
  Locale,
} from "../../src/infra/platform/protocols/v2";
import type { DialogHandle } from "../../src/infra/platform/protocols/v2/api/dialog";
import type {
  SliderElement,
  TabsElement,
} from "../../src/infra/platform/protocols/v2/components";
import {
  chartWidth,
  currentChart,
  energyChart,
  type ScrubParameter,
} from "./components/plots";
import { tube } from "./components/tube";
import { messages, type Messages } from "./locales/messages";
import {
  clamp,
  limits,
  normalizeSnapshot,
  observe,
  parameterValue,
  response,
  retardingSetting,
  threshold,
  workFunction,
  type Parameter,
  type Snapshot,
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
  };
  declare locale: Locale;
  declare private data: Snapshot;
  declare private plotHeight: number;
  private context?: ExperimentContext;
  private pointer?: { id: number; key: ScrubParameter; target: SVGElement };
  private readonly help = document.createElement("div");
  private dialog?: DialogHandle;
  private readonly plotObserver = new ResizeObserver(([entry]) => {
    const { width, height } = entry.contentRect;
    if (width > 0 && height > 0)
      this.plotHeight = clamp(
        Math.round((height * chartWidth) / width),
        205,
        420,
      );
  });

  constructor() {
    super();
    this.locale = "zh-CN";
    this.data = normalizeSnapshot(null);
    this.plotHeight = 280;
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
    };
  }

  connectedCallback() {
    super.connectedCallback();
    document.addEventListener("visibilitychange", this.onVisibility);
    window.addEventListener("pagehide", this.pause);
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

  private observePlot = (element?: Element) => {
    this.plotObserver.disconnect();
    if (element) this.plotObserver.observe(element);
  };

  pause = () => {
    const pointer = this.pointer;
    this.pointer = undefined;
    if (pointer?.target.hasPointerCapture(pointer.id))
      pointer.target.releasePointerCapture(pointer.id);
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
    if (save) this.persist();
  }

  private change(key: Parameter, raw: number, save = true) {
    const value = parameterValue(key, raw);
    if (this.data.settings[key] !== value)
      this.set({ settings: { ...this.data.settings, [key]: value } }, save);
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
    const view = (event.currentTarget as TabsElement).value;
    if (view !== "current" && view !== "energy") return;
    this.pause();
    this.set({ view });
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
          <span>${t[key]}</span><output>${valueText}</output>
        </div>
        <phy-slider
          .label=${t[key]}
          .valueText=${valueText}
          .value=${value}
          .min=${min}
          .max=${max}
          .step=${step}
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
    const { settings, reference, view } = this.data;
    const observation = observe(settings);
    const chart =
      view === "current"
        ? currentChart(
            this.plotHeight,
            settings,
            observation,
            response(reference),
            this.scrub,
            t,
          )
        : energyChart(this.plotHeight, settings, observation, this.scrub, t);
    const { photon, energy, stop, current, wavelength, status } = observation;
    const meter = meterLabel(current);
    const entries = [
      ["photon", t.photon, measured(photon, "eV")],
      ["kinetic", t.kinetic, measured(energy, "eV")],
      ["stopping", t.stopping, measured(stop, "V")],
      ["wavelength", t.wavelength, `${wavelength.toFixed(1)} nm`],
    ];
    return html`
      <header class="heading"><h1>${t.title}</h1></header>
      <div class="workbench">
        <phy-box class="panel" role="region" aria-label=${t.settings}>
          <div class="panel-heading"><h2>${t.settings}</h2></div>
          <div class="parameters">
            ${parameters.map((key) => this.parameter(key, t))}
          </div>
          <div class="cathode-specs">
            <div class="line">
              <span>${t.cutoff}</span
              ><output data-readout="cutoff">${threshold} THz</output>
            </div>
            <div class="line">
              <span>${t.workFunction}</span
              ><output>${measured(workFunction, "eV")}</output>
            </div>
          </div>
          <div class="presets">
            <h3>${t.presets}</h3>
            <phy-button @click=${() => this.change("frequency", 500)}
              >${t.belowPreset}</phy-button
            >
            <phy-button @click=${() => this.change("frequency", threshold)}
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
              ${tube(settings, observation, meter, t)}
            </div>
            <p>${t.sceneHint[status]}</p>
          </div>
          <div class="meter">
            <div>
              <span>${t.current}</span
              ><output data-readout="current">${meter}</output>
            </div>
            ${wavelength < 380 && settings.intensity > 0 ? html`<span>${t.uv}</span>` : nothing}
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
        <phy-box class="panel" role="region" aria-label=${t.views}>
          <div class="panel-heading"><h2>${t.views}</h2></div>
          <phy-tabs
            class="observation-tabs"
            .label=${t.views}
            .value=${view}
            .items=${[
              { value: "current", label: t.currentView },
              { value: "energy", label: t.energyView },
            ]}
            @change=${this.selectView}
          >
            <div class="plot" slot=${view} ${ref(this.observePlot)}>
              ${chart}
            </div>
          </phy-tabs>
          ${
            view === "current"
              ? html`<div class="comparison">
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
                    @click=${() => this.set({ reference: { frequency: settings.frequency, intensity: settings.intensity } })}
                    >${t.pin}</phy-button
                  >
                </div>`
              : nothing
          }
          <div class="formula">
            <phy-math .source=${formula}></phy-math>
            <p>${view === "current" ? t.currentNote : t.energyNote}</p>
          </div>
        </phy-box>
      </div>
    `;
  }
}
