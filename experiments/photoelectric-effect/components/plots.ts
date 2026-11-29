import { svg } from "lit";
import type { Messages } from "../locales/messages";
import {
  clamp,
  currentAt,
  currentLimit,
  limits,
  maxEnergy,
  threshold,
  type Observation,
  type Response,
  type Settings,
} from "../model/photoelectric";

export const chartWidth = 350;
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
  const { min, max } = limits[key];
  const left = 46;
  const right = 326;
  const top = 28;
  const bottom = height - 40;
  const x = (value: number) =>
    left + ((right - left) * (value - min)) / (max - min);
  const y = (value: number) => bottom - ((bottom - top) * value) / yMax;
  return { height, left, right, top, bottom, x, y, key, min, max };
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
      <text class="chart-label" x=${x(value)} y=${bottom + 18} text-anchor="middle">${value}</text>
    `,
    )}
    ${yTicks.map(
      (value) => svg`
      <line class="grid" x1=${left} x2=${right} y1=${y(value)} y2=${y(value)} />
      <text class="chart-label" x=${left - 7} y=${y(value) + 4} text-anchor="end">${value}</text>
    `,
    )}
    <path class="axis" d=${`M ${left} ${top} V ${bottom} H ${right}`} />
    <text class="chart-label" x=${left} y="15">${yLabel}</text>
    <text class="chart-label" x=${right} y=${height - 6} text-anchor="end">${xLabel}</text>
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
      <circle class="marker" cx=${cx} cy=${cy} r="4.7" />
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
      (voltage) => `${chart.x(voltage)},${chart.y(currentAt(source, voltage))}`,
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
  const chart = axes(height, "reverse", currentLimit);
  const stop =
    observation.stop === null || observation.stop === 0
      ? null
      : chart.x(observation.stop);
  return svg`<svg class="observation-chart" viewBox=${`0 0 ${chartWidth} ${height}`} role="img" aria-label=${t.currentView}
    data-chart="current" data-voltage=${settings.reverse} data-current=${observation.current} data-stop=${observation.stop ?? ""}>
    ${grid(chart, [0, 0.6, 1.2, 1.8, 2.4], [0, 6, 12, 18], "Uᵣ (V)", "I (μA)")}
    ${
      stop === null
        ? svg``
        : svg`
      <line class="limit-line" x1=${stop} x2=${stop} y1=${chart.top} y2=${chart.bottom} />
      <text class="chart-label limit-label" x=${stop} y="15" text-anchor="middle">Uₛ</text>
    `
    }
    <polyline class="trace reference" points=${trace(chart, reference)} />
    <polyline class="trace live" points=${trace(chart, observation)} />
    ${cursor(chart, settings.reverse, observation.current)}
    ${hit(chart, input)}
  </svg>`;
}

export function energyChart(
  height: number,
  settings: Settings,
  observation: Observation,
  input: Input,
  t: Messages,
) {
  const chart = axes(height, "frequency", 2.4);
  const cutoff = chart.x(threshold);
  return svg`<svg class="observation-chart" viewBox=${`0 0 ${chartWidth} ${height}`} role="img" aria-label=${t.energyView}
    data-chart="energy" data-frequency=${settings.frequency} data-energy=${observation.energy ?? ""}>
    <rect class="below-cutoff" x=${chart.left} y=${chart.top} width=${cutoff - chart.left} height=${chart.bottom - chart.top} />
    ${grid(chart, [420, threshold, 700, 900, 1100], [0, 0.6, 1.2, 1.8, 2.4], "f (THz)", "Kₘₐₓ (eV)")}
    <line class="limit-line" x1=${cutoff} x2=${cutoff} y1=${chart.top} y2=${chart.bottom} />
    <text class="chart-label limit-label" x=${cutoff} y="15" text-anchor="middle">f₀</text>
    <path class="trace live" d=${`M ${cutoff} ${chart.bottom} L ${chart.right} ${chart.y(maxEnergy(limits.frequency.max)!)}`} />
    <circle class="threshold-marker" cx=${cutoff} cy=${chart.bottom} r="3" />
    ${cursor(chart, settings.frequency, observation.energy)}
    ${hit(chart, input)}
  </svg>`;
}
