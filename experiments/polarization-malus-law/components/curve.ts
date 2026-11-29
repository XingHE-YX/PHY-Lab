import { svg } from "lit";
import type { Messages } from "../locales/messages";
import { angleRange, comparisonAngles, transmission } from "../model/malus";

export const chartWidth = 344;
const left = 51;
const right = 321;
const top = 24;
const angleTicks = [0, 45, 90, 135, 180];
const intensityTicks = [0, 0.25, 0.5, 0.75, 1];
const xAt = (angle: number) => left + (angle / angleRange.max) * (right - left);
const trace = Array.from(
  { length: angleRange.max + 1 },
  (_, angle) =>
    `${xAt(angle).toFixed(3)},${transmission(angle).intensity.toFixed(6)}`,
).join(" ");

export function curve(
  height: number,
  angle: number,
  intensity: number,
  t: Messages,
) {
  const bottom = height - 44;
  const span = bottom - top;
  const yAt = (value: number) => bottom - value * span;
  const x = xAt(angle);
  const y = yAt(intensity);
  return svg`<svg class="curve" viewBox=${`0 0 ${chartWidth} ${height}`} role="img"
    aria-label=${t.curve} data-angle=${angle} data-intensity=${intensity}>
    <text class="chart-label" x=${left} y="15">I/I₀</text>
    ${intensityTicks.map(
      (value) => svg`
      <line class="grid-line" x1=${left} x2=${right} y1=${yAt(value)} y2=${yAt(value)} />
      <text class="chart-label" x="44" y=${yAt(value) + 4} text-anchor="end">${100 * value}%</text>
    `,
    )}
    ${angleTicks.map(
      (tick) => svg`
      <line class="grid-line" x1=${xAt(tick)} x2=${xAt(tick)} y1=${top} y2=${bottom} />
      <text class="chart-label" x=${xAt(tick)} y=${bottom + 18} text-anchor="middle">${tick}°</text>
    `,
    )}
    <path class="chart-axis" d=${`M ${left} ${top} V ${bottom} H ${right}`} />
    <text class="chart-label" x=${right} y=${height - 5} text-anchor="end">θ</text>
    <polyline class="trace" points=${trace} transform=${`translate(0 ${bottom}) scale(1 ${-span})`} />
    ${comparisonAngles.map(
      (key) => svg`
      <circle class="comparison-dot" cx=${xAt(key)} cy=${yAt(transmission(key).intensity)} r="3.5" />
    `,
    )}
    <path class="chart-guide" d=${`M ${left} ${y} H ${x} V ${bottom}`} />
    <circle class="curve-marker" cx=${x} cy=${y} r="5" />
  </svg>`;
}
