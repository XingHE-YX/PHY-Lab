import { html, svg } from "lit";
import type { Messages } from "../locales/messages";
import {
  clamp,
  currentAt,
  currentLimit,
  limits,
  maxEnergy,
  metalList,
  type MetalId,
  type Observation,
  type Response,
  type Settings,
} from "../model/photoelectric";
import { rayColor } from "./tube";

export const chartWidth = 344;
export type ScrubParameter = "reverse" | "frequency";
type Scrubber = (
  event: PointerEvent,
  key: ScrubParameter,
  value: number,
) => void;
interface Input {
  start: Scrubber;
  move: Scrubber;
  end(event: PointerEvent): void;
}

function axes(height: number, key: ScrubParameter, yMax: number) {
  const viewHeight = Math.max(176, Math.round(height));
  const { min, max } = limits[key];
  const left = 44;
  const right = 324;
  const top = 24;
  const bottom = viewHeight - 36;
  const x = (value: number) =>
    left + ((right - left) * (value - min)) / (max - min);
  const y = (value: number) => bottom - ((bottom - top) * value) / yMax;
  return { height: viewHeight, left, right, top, bottom, x, y, key, min, max };
}

type Axes = ReturnType<typeof axes>;

function grid(
  chart: Axes,
  xTicks: readonly number[],
  yTicks: readonly number[],
  xLabel: string,
  yLabel: string,
) {
  const { left, right, top, bottom, height, x, y } = chart;
  return svg`
    ${xTicks.map(
      (value) => svg`
      <line class="grid" x1=${x(value)} x2=${x(value)} y1=${top} y2=${bottom} />
      <text class="chart-label" x=${x(value)} y=${bottom + 15} text-anchor="middle">${value}</text>
    `,
    )}
    ${yTicks.map(
      (value) => svg`
      <line class="grid" x1=${left} x2=${right} y1=${y(value)} y2=${y(value)} />
      <text class="chart-label" x=${left - 6} y=${y(value) + 3.5} text-anchor="end">${value}</text>
    `,
    )}
    <path class="axis" d=${`M ${left} ${top} V ${bottom} H ${right}`} />
    <text class="chart-label" x=${left} y="14">${yLabel}</text>
    <text class="chart-label" x=${right} y=${height - 5} text-anchor="end">${xLabel}</text>
  `;
}

function cursor(chart: Axes, xValue: number, yValue: number | null) {
  const cx = chart.x(xValue);
  const cy = yValue === null ? chart.top : chart.y(yValue);
  return svg`
    <line class="crosshair" x1=${cx} x2=${cx} y1=${cy} y2=${chart.bottom} />
    ${
      yValue === null
        ? svg``
        : svg`
      <line class="crosshair" x1=${chart.left} x2=${cx} y1=${cy} y2=${cy} />
      <circle class="marker" cx=${cx} cy=${cy} r="4.8" />
    `
    }
  `;
}

function valueAt(event: PointerEvent, chart: Axes) {
  const matrix = (
    event.currentTarget as SVGElement
  ).ownerSVGElement?.getScreenCTM();
  if (!matrix) return null;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    matrix.inverse(),
  );
  return (
    chart.min +
    (chart.max - chart.min) *
      clamp((point.x - chart.left) / (chart.right - chart.left), 0, 1)
  );
}

function hit(chart: Axes, input: Input) {
  return svg`<rect class="chart-hit" x=${chart.left} y=${chart.top} width=${chart.right - chart.left} height=${chart.bottom - chart.top}
    @pointerdown=${(event: PointerEvent) => {
      const value = valueAt(event, chart);
      if (value !== null) input.start(event, chart.key, value);
    }}
    @pointermove=${(event: PointerEvent) => {
      if (
        !(event.currentTarget as SVGElement).hasPointerCapture(event.pointerId)
      )
        return;
      const value = valueAt(event, chart);
      if (value !== null) input.move(event, chart.key, value);
    }}
    @pointerup=${input.end} @pointercancel=${input.end} @lostpointercapture=${input.end} />`;
}

function trace(chart: Axes, source: Response) {
  const samples = [0, source.stop ?? 0, limits.reverse.max];
  return samples
    .map(
      (voltage) =>
        `${chart.x(voltage).toFixed(2)},${chart.y(currentAt(source, voltage)).toFixed(2)}`,
    )
    .join(" ");
}

export function currentChart(
  height: number,
  settings: Settings,
  observation: Observation,
  reference: Response,
  input: Input,
  t: Messages,
) {
  const yMax =
    observation.metal.id === "cesium" || observation.zeroBias > currentLimit
      ? 20
      : currentLimit;
  const yTicks = yMax === 20 ? [0, 5, 10, 15, 20] : [0, 6, 12, 18];
  const chart = axes(height, "reverse", yMax);
  const stop =
    observation.stop === null || observation.stop === 0
      ? null
      : chart.x(observation.stop);
  const livePts = trace(chart, observation);
  const areaPts = `${chart.left},${chart.bottom} ${livePts} ${chart.right},${chart.bottom}`;

  return svg`<svg class="observation-chart" viewBox=${`0 0 ${chartWidth} ${chart.height}`} role="img" aria-label=${t.currentView}
    data-chart="current" data-voltage=${settings.reverse} data-current=${observation.current} data-stop=${observation.stop ?? ""}>
    ${grid(chart, [0, 0.6, 1.2, 1.8, 2.4], yTicks, "Uᵣ (V)", "I (μA)")}
    <polygon class="curve-area" points=${areaPts} />
    ${
      stop === null
        ? svg``
        : svg`
      <line class="limit-line" x1=${stop} x2=${stop} y1=${chart.top} y2=${chart.bottom} />
      <text class="chart-label limit-label" x=${Math.min(chart.right - 16, stop + 5)} y=${chart.top + 14}>Uₛ</text>
    `
    }
    <polyline class="trace reference" points=${trace(chart, reference)} />
    <polyline class="trace live" points=${livePts} />
    ${cursor(chart, settings.reverse, observation.current)}
    ${hit(chart, input)}
  </svg>`;
}

export function energyChart(
  height: number,
  settings: Settings,
  observation: Observation,
  samples: readonly number[],
  input: Input,
  t: Messages,
) {
  const chart = axes(height, "frequency", 2.4);
  const cutoff = chart.x(observation.metal.cutoff);
  const activeTop = maxEnergy(limits.frequency.max, observation.metal.cutoff)!;
  const xTicks = [420, observation.metal.cutoff, 750, 950, 1100]
    .filter((v, i, arr) => arr.indexOf(v) === i)
    .sort((a, b) => a - b);

  return svg`<svg class="observation-chart" viewBox=${`0 0 ${chartWidth} ${chart.height}`} role="img" aria-label=${t.energyView}
    data-chart="energy" data-frequency=${settings.frequency} data-energy=${observation.energy ?? ""}>
    <rect class="below-cutoff" x=${chart.left} y=${chart.top} width=${Math.max(0, cutoff - chart.left)} height=${chart.bottom - chart.top} />
    ${grid(chart, xTicks, [0, 0.6, 1.2, 1.8, 2.4], "f (THz)", "Kₘₐₓ (eV)")}

    <!-- Parallel ghost lines for other metals demonstrating universal Planck slope h -->
    ${metalList
      .filter((m) => m.id !== observation.metal.id)
      .map((m) => {
        const mx0 = chart.x(m.cutoff);
        const topE = maxEnergy(limits.frequency.max, m.cutoff)!;
        const my1 = chart.y(topE);
        return svg`
          <line class="ghost-metal" x1=${mx0.toFixed(1)} y1=${chart.bottom} x2=${chart.right} y2=${my1.toFixed(1)} />
          <text class="ghost-label" x=${chart.right - 3} y=${(my1 - 3).toFixed(1)} text-anchor="end">${m.symbol}</text>
        `;
      })}

    <line class="limit-line" x1=${cutoff} x2=${cutoff} y1=${chart.top} y2=${chart.bottom} />
    <text class="chart-label limit-label" x=${cutoff + 5} y=${chart.top + 14}>f₀</text>
    <path class="trace live" d=${`M ${cutoff} ${chart.bottom} L ${chart.right} ${chart.y(activeTop)}`} />
    <circle class="threshold-marker" cx=${cutoff} cy=${chart.bottom} r="3.2" />

    <!-- Logged Millikan data points -->
    ${samples.map((freq) => {
      const e = maxEnergy(freq, observation.metal.cutoff);
      if (e === null) return svg``;
      return svg`<circle class="sample-dot" data-sample=${freq} cx=${chart.x(freq)} cy=${chart.y(e)} r="4" />`;
    })}

    ${cursor(chart, settings.frequency, observation.energy)}
    ${hit(chart, input)}
  </svg>`;
}

export function energyWell(
  settings: Settings,
  observation: Observation,
  onSelectMetal: (id: MetalId) => void,
  t: Messages,
) {
  const { metal, photon, energy } = observation;
  const light = rayColor(settings.frequency);

  // Energy vertical scale: vacuum level E = 0 at y = 92; 1 eV = 20px
  const vacY = 92;
  const scale = 20;
  const bottomWellY = Math.min(170, vacY + metal.workFunction * scale);
  const photonTopY = Math.max(12, bottomWellY - photon * scale);
  const kMaxTopY =
    energy !== null && energy > 0 ? Math.max(12, vacY - energy * scale) : vacY;
  const barrierTopY = Math.max(12, vacY - settings.reverse * scale);
  const clearsBarrier = energy !== null && energy > settings.reverse;

  return html`<div class="well-panel">
    <svg
      class="well-diagram"
      viewBox="0 0 344 192"
      role="img"
      aria-label=${t.wellView}
    >
      <defs>
        <marker
          id="photon-head"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto"
        >
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" fill=${light} />
        </marker>
      </defs>

      <!-- Vacuum escape level E = 0 -->
      <line class="well-vac" x1="16" y1=${vacY} x2="328" y2=${vacY} />
      <text class="well-axis-label" x="328" y=${vacY - 4} text-anchor="end">
        E = 0
      </text>

      <!-- Metal potential well -->
      <rect
        class="well-metal"
        x="24"
        y=${vacY}
        width="144"
        height=${bottomWellY - vacY}
        rx="2"
      />
      <line
        class="well-floor"
        x1="24"
        y1=${bottomWellY}
        x2="168"
        y2=${bottomWellY}
      />
      <text
        class="well-metal-name"
        x="96"
        y=${bottomWellY + 13}
        text-anchor="middle"
      >
        ${metal.symbol} (−φ = −${metal.workFunction.toFixed(2)} eV)
      </text>

      <!-- Incoming photon energy arrow hf -->
      <line
        class="well-photon"
        x1="54"
        y1=${bottomWellY}
        x2="54"
        y2=${photonTopY}
        stroke=${light}
        marker-end="url(#photon-head)"
      />
      <text
        class="well-val"
        x="64"
        y=${photonTopY < vacY - 16 ? Math.max(24, (vacY + photonTopY) / 2 + 4) : vacY + 22}
        fill=${light}
      >
        hf = ${photon.toFixed(2)} eV
      </text>

      <!-- Surplus K_max bar above vacuum level -->
      ${
        energy !== null && energy > 0
          ? svg`
            <rect
              class="well-kmax"
              x="184"
              y=${kMaxTopY}
              width="44"
              height=${vacY - kMaxTopY}
              rx="2"
            />
            <text class="well-bar-val primary" x="206" y=${kMaxTopY - 5} text-anchor="middle">
              ${energy.toFixed(2)}
            </text>
          `
          : svg``
      }
      <text class="well-bar-lbl" x="206" y=${vacY + 14} text-anchor="middle">
        Kₘₐₓ
      </text>

      <!-- Retarding potential barrier eU_r -->
      <rect
        class=${clearsBarrier ? "well-barrier" : "well-barrier blocking"}
        x="246"
        y=${barrierTopY}
        width="44"
        height=${Math.max(2, vacY - barrierTopY)}
        rx="2"
      />
      <text
        class="well-bar-val"
        x="268"
        y=${barrierTopY - 5}
        text-anchor="middle"
      >
        ${settings.reverse.toFixed(2)}
      </text>
      <text class="well-bar-lbl" x="268" y=${vacY + 14} text-anchor="middle">
        eUᵣ
      </text>

      <!-- Comparison reference line from K_max to eU_r -->
      ${
        energy !== null && energy > 0
          ? svg`<line class="well-cmp" x1="184" y1=${kMaxTopY} x2="294" y2=${kMaxTopY} />`
          : svg``
      }
    </svg>

    <table class="metal-table" aria-label=${t.metalLabel}>
      <thead>
        <tr>
          <th scope="col">${t.wellTableMetal}</th>
          <th scope="col">${t.wellTableCutoff}</th>
          <th scope="col">${t.wellTableWork}</th>
        </tr>
      </thead>
      <tbody>
        ${metalList.map(
          (item) =>
            html`<tr
              class="metal-row"
              data-metal-row=${item.id}
              ?data-active=${item.id === metal.id}
              tabindex="0"
              @click=${() => onSelectMetal(item.id)}
              @keydown=${(e: KeyboardEvent) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectMetal(item.id);
                }
              }}
            >
              <th scope="row">${t.metals[item.id]} (${item.symbol})</th>
              <td>${item.cutoff}</td>
              <td>${item.workFunction.toFixed(3)}</td>
            </tr>`,
        )}
      </tbody>
    </table>
    <p class="panel-hint">${t.wellTableHint}</p>
  </div>`;
}
