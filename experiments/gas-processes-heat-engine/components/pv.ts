import { svg } from "lit";
import {
  along,
  type Cycle,
  type Observation,
  type Process,
  type State,
} from "../model/carnot";
import type { Messages } from "../locales/messages";

export const chartWidth = 360;
const divisions = [0, 1, 2, 3, 4];
const axisMax = (value: number, multiple: number) =>
  multiple * Math.ceil(value / multiple);

export function diagram(cycle: Cycle, height: number) {
  const plot = { left: 49, right: 338, top: 28, bottom: height - 40 };
  const volumeMax = axisMax(cycle.maxVolume * 1.03, 20);
  const pressureMax = axisMax(cycle.maxPressure * 1.03, 100);
  const x = (volume: number) =>
    plot.left + (volume / volumeMax) * (plot.right - plot.left);
  const y = (pressure: number) =>
    plot.bottom - (pressure / pressureMax) * (plot.bottom - plot.top);
  const point = ({ volume, pressure }: State) =>
    `${x(volume).toFixed(2)},${y(pressure).toFixed(2)}`;
  const segment = (process: Process, fraction = 1) => {
    const count = Math.max(1, Math.ceil(40 * fraction));
    return Array.from({ length: count + 1 }, (_, index) =>
      point(along(process, (fraction * index) / count).point),
    ).join(" ");
  };
  const paths = cycle.stages.map((process) => segment(process));
  const directions = cycle.stages.map((process) => {
    const middle = along(process, 0.5).point;
    const next = along(process, 0.51).point;
    const dx = x(next.volume) - x(middle.volume);
    const dy = y(next.pressure) - y(middle.pressure);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    return `translate(${x(middle.volume)} ${y(middle.pressure)}) rotate(${angle})`;
  });
  return {
    height,
    plot,
    volumeMax,
    pressureMax,
    x,
    y,
    segment,
    paths,
    directions,
  };
}

export function pv(
  cycle: Cycle,
  chart: ReturnType<typeof diagram>,
  observation: Observation,
  t: Messages,
) {
  const { point, fraction, stage, complete } = observation;
  const {
    x,
    y,
    height,
    plot,
    volumeMax,
    pressureMax,
    paths,
    segment,
    directions,
  } = chart;
  const cursorX = x(point.volume);
  const cursorY = y(point.pressure);
  const letters = ["A", "B", "C", "D"];
  return svg`<svg class="pv-chart" viewBox=${`0 0 ${chartWidth} ${height}`} role="img" aria-label=${t.diagram}
    data-volume=${point.volume} data-pressure=${point.pressure} data-complete=${complete}>
    ${divisions.map((i) => {
      const pressure = (i * pressureMax) / 4;
      const volume = (i * volumeMax) / 4;
      return svg`
        <line class="grid" x1=${plot.left} x2=${plot.right} y1=${y(pressure)} y2=${y(pressure)} />
        <line class="grid" y1=${plot.top} y2=${plot.bottom} x1=${x(volume)} x2=${x(volume)} />
        <text class="axis-label" x="42" y=${y(pressure) + 4} text-anchor="end">${pressure}</text>
        <text class="axis-label" x=${x(volume)} y=${plot.bottom + 17} text-anchor="middle">${volume}</text>
      `;
    })}
    <path class="axis" d=${`M ${plot.left} ${plot.top} V ${plot.bottom} H ${plot.right}`} />
    <text class="axis-label" x=${plot.left} y="16">P (kPa)</text>
    <text class="axis-label" x=${plot.right} y=${height - 6} text-anchor="end">V (L)</text>
    ${complete ? svg`<polygon class="cycle-area" points=${paths.join(" ")} />` : svg``}
    ${paths.map(
      (path, index) => svg`
      <polyline class=${`cycle-path ${cycle.stages[index].contact}`} points=${path} />
      ${
        index <= stage
          ? svg`<polyline class=${`traveled ${cycle.stages[index].contact}`}
        points=${index < stage || complete ? path : segment(observation.process, fraction)} />`
          : svg``
      }
      <path class=${`direction ${cycle.stages[index].contact}`} d="M-5 -4 L0 0 L-5 4" transform=${directions[index]} />
    `,
    )}
    ${cycle.points.map(
      (item, i) => svg`
      <circle class="vertex" cx=${x(item.volume)} cy=${y(item.pressure)} r="3" />
      <text class="vertex-name" x=${x(item.volume) + (i === 3 ? -9 : 9)} y=${y(item.pressure) + (i === 3 ? 15 : -8)}>${letters[i]}</text>
    `,
    )}
    <path class="crosshair" d=${`M ${plot.left} ${cursorY} H ${cursorX} V ${plot.bottom}`} />
    <circle class="current-point" cx=${cursorX} cy=${cursorY} r="5.4" />
  </svg>`;
}
