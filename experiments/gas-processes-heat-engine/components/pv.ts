import { html, svg } from "lit";
import {
  along,
  gasConstant,
  type Cycle,
  type Observation,
  type Process,
  type Settings,
  type State,
} from "../model/carnot";
import type { Messages } from "../locales/messages";

export const chartWidth = 344;
const divisions = [0, 1, 2, 3, 4];
const letters = ["A", "B", "C", "D"] as const;
const axisMax = (value: number, multiple: number) =>
  multiple * Math.ceil(value / multiple);

const kJ = (joules: number) =>
  `${(Math.abs(joules) < 5 ? 0 : joules / 1000).toFixed(2)}`;

export function diagram(cycle: Cycle, height: number) {
  const viewHeight = Math.max(176, Math.round(height));
  const plot = { left: 46, right: 326, top: 24, bottom: viewHeight - 36 };
  const volumeMax = axisMax(cycle.maxVolume * 1.06, 20);
  const pressureMax = axisMax(cycle.maxPressure * 1.06, 100);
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
    const next = along(process, 0.52).point;
    const dx = x(next.volume) - x(middle.volume);
    const dy = y(next.pressure) - y(middle.pressure);
    const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
    return `translate(${x(middle.volume).toFixed(1)} ${y(middle.pressure).toFixed(1)}) rotate(${angle.toFixed(1)})`;
  });
  return {
    height: viewHeight,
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

function isothermPath(temperature: number, chart: ReturnType<typeof diagram>) {
  const { volumeMax, pressureMax, x, y } = chart;
  const minV = Math.max(
    volumeMax * 0.04,
    (gasConstant * temperature) / pressureMax,
  );
  if (minV >= volumeMax) return "";
  const steps = 40;
  return Array.from({ length: steps + 1 }, (_, i) => {
    const v = minV + ((volumeMax - minV) * i) / steps;
    const p = (gasConstant * temperature) / v;
    return `${x(v).toFixed(1)},${y(p).toFixed(1)}`;
  }).join(" ");
}

export function pv(
  cycle: Cycle,
  settings: Settings,
  chart: ReturnType<typeof diagram>,
  observation: Observation,
  showIsotherms: boolean,
  onSelectStage: (stage: number) => void,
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

  return svg`<svg class="pv-chart" viewBox=${`0 0 ${chartWidth} ${height}`} role="img" aria-label=${t.diagram}
    data-volume=${point.volume} data-pressure=${point.pressure} data-complete=${complete}>
    ${divisions.map((i) => {
      const pressure = (i * pressureMax) / 4;
      const volume = (i * volumeMax) / 4;
      return svg`
        <line class="grid" x1=${plot.left} x2=${plot.right} y1=${y(pressure)} y2=${y(pressure)} />
        <line class="grid" y1=${plot.top} y2=${plot.bottom} x1=${x(volume)} x2=${x(volume)} />
        <text class="axis-label" x="40" y=${y(pressure) + 3.5} text-anchor="end">${pressure}</text>
        <text class="axis-label" x=${x(volume)} y=${plot.bottom + 15} text-anchor="middle">${volume}</text>
      `;
    })}
    ${
      showIsotherms
        ? svg`
          <polyline class="isotherm hot-iso" points=${isothermPath(settings.hot, chart)} />
          <polyline class="isotherm cold-iso" points=${isothermPath(settings.cold, chart)} />
        `
        : svg``
    }
    <path class="axis" d=${`M ${plot.left} ${plot.top} V ${plot.bottom} H ${plot.right}`} />
    <text class="axis-label" x=${plot.left} y="15">P (kPa)</text>
    <text class="axis-label" x=${plot.right} y=${height - 5} text-anchor="end">V (L)</text>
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
      <path class=${`direction ${cycle.stages[index].contact}`} d="M-4.5 -3.5 L0 0 L-4.5 3.5" transform=${directions[index]} />
    `,
    )}
    ${cycle.points.map(
      (item, i) => svg`
      <g class="vertex-hit" @click=${() => onSelectStage(i)}>
        <circle class="vertex" cx=${x(item.volume)} cy=${y(item.pressure)} r="3.4" />
        <circle class="vertex-touch" cx=${x(item.volume)} cy=${y(item.pressure)} r="10" />
        <text class="vertex-name" x=${x(item.volume) + (i === 3 ? -9 : 9)} y=${y(item.pressure) + (i === 3 ? 14 : -7)}>${letters[i]}</text>
      </g>
    `,
    )}
    <path class="crosshair" d=${`M ${plot.left} ${cursorY} H ${cursorX} V ${plot.bottom}`} />
    <circle class="current-point" cx=${cursorX} cy=${cursorY} r="5.2" />
  </svg>`;
}

export function tsDiagram(
  cycle: Cycle,
  height: number,
  observation: Observation,
  onSelectStage: (stage: number) => void,
  t: Messages,
) {
  const viewHeight = Math.max(176, Math.round(height));
  const plot = { left: 48, right: 326, top: 24, bottom: viewHeight - 36 };
  const sMinRaw = cycle.minEntropy;
  const sMaxRaw = cycle.maxEntropy;
  const sSpan = Math.max(2, sMaxRaw - sMinRaw);
  const sMin = sMinRaw - sSpan * 0.14;
  const sMax = sMaxRaw + sSpan * 0.14;

  const tMin = Math.max(200, Math.floor((cycle.minTemperature - 60) / 50) * 50);
  const tMax = Math.ceil((cycle.maxTemperature + 60) / 50) * 50;

  const x = (s: number) =>
    plot.left + ((s - sMin) / (sMax - sMin)) * (plot.right - plot.left);
  const y = (temp: number) =>
    plot.bottom - ((temp - tMin) / (tMax - tMin)) * (plot.bottom - plot.top);

  const segment = (process: Process, fraction = 1) => {
    const count = Math.max(1, Math.ceil(36 * fraction));
    return Array.from({ length: count + 1 }, (_, idx) => {
      const st = along(process, (fraction * idx) / count).point;
      return `${x(st.entropy).toFixed(2)},${y(st.temperature).toFixed(2)}`;
    }).join(" ");
  };

  const paths = cycle.stages.map((p) => segment(p));
  const directions = cycle.stages.map((process) => {
    const mid = along(process, 0.5).point;
    const nxt = along(process, 0.52).point;
    const angle =
      (Math.atan2(
        y(nxt.temperature) - y(mid.temperature),
        x(nxt.entropy) - x(mid.entropy),
      ) *
        180) /
      Math.PI;
    return `translate(${x(mid.entropy).toFixed(1)} ${y(mid.temperature).toFixed(1)}) rotate(${angle.toFixed(1)})`;
  });

  const { point, stage, fraction, complete } = observation;
  const cx = x(point.entropy);
  const cy = y(point.temperature);

  return svg`<svg class="ts-chart" viewBox=${`0 0 ${chartWidth} ${viewHeight}`} role="img" aria-label=${t.tsTab}>
    ${divisions.map((i) => {
      const temp = tMin + ((tMax - tMin) * i) / 4;
      const ent = sMin + ((sMax - sMin) * i) / 4;
      return svg`
        <line class="grid" x1=${plot.left} x2=${plot.right} y1=${y(temp)} y2=${y(temp)} />
        <line class="grid" y1=${plot.top} y2=${plot.bottom} x1=${x(ent)} x2=${x(ent)} />
        <text class="axis-label" x="42" y=${y(temp) + 3.5} text-anchor="end">${Math.round(temp)}</text>
        <text class="axis-label" x=${x(ent)} y=${plot.bottom + 15} text-anchor="middle">${ent.toFixed(1)}</text>
      `;
    })}
    <path class="axis" d=${`M ${plot.left} ${plot.top} V ${plot.bottom} H ${plot.right}`} />
    <text class="axis-label" x=${plot.left} y="15">T (K)</text>
    <text class="axis-label" x=${plot.right} y=${viewHeight - 5} text-anchor="end">ΔS (J/K)</text>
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
      <path class=${`direction ${cycle.stages[index].contact}`} d="M-4.5 -3.5 L0 0 L-4.5 3.5" transform=${directions[index]} />
    `,
    )}
    ${cycle.points.map(
      (item, i) => svg`
      <g class="vertex-hit" @click=${() => onSelectStage(i)}>
        <circle class="vertex" cx=${x(item.entropy)} cy=${y(item.temperature)} r="3.4" />
        <circle class="vertex-touch" cx=${x(item.entropy)} cy=${y(item.temperature)} r="10" />
        <text class="vertex-name" x=${x(item.entropy) + (i === 0 || i === 3 ? -10 : 9)} y=${y(item.temperature) + (i < 2 ? -7 : 14)}>${letters[i]}</text>
      </g>
    `,
    )}
    <path class="crosshair" d=${`M ${plot.left} ${cy} H ${cx} V ${plot.bottom}`} />
    <circle class="current-point" cx=${cx} cy=${cy} r="5.2" />
  </svg>`;
}

export function energyLedger(
  cycle: Cycle,
  observation: Observation,
  onSelectStage: (stage: number) => void,
  t: Messages,
) {
  const full = cycle.totals[cycle.totals.length - 1];
  const effPct = cycle.fullEfficiency * 100;
  const carnotPct = cycle.carnotLimit * 100;
  const rejectPct = Math.max(0, 100 - effPct);

  return html`<div class="energy-panel">
    <div class="sankey-block">
      <div class="sankey-head">
        <span>${t.sankeyTitle}</span>
      </div>
      <div class="sankey-bar" role="img" aria-label=${t.sankeyTitle}>
        <div class="sankey-work" style=${`width:${effPct.toFixed(1)}%`}>
          W ${effPct.toFixed(1)}%
        </div>
        <div class="sankey-reject" style=${`width:${rejectPct.toFixed(1)}%`}>
          Qₒᵤₜ ${rejectPct.toFixed(1)}%
        </div>
        <div
          class="sankey-limit"
          style=${`left:${carnotPct.toFixed(1)}%`}
          title=${`${t.carnotLimit}: ${carnotPct.toFixed(1)}%`}
        ></div>
      </div>
      <div class="sankey-meta">
        <span>${t.efficiency}: <strong>${effPct.toFixed(1)}%</strong></span>
        <span>${t.carnotLimit}: <strong>${carnotPct.toFixed(1)}%</strong></span>
      </div>
    </div>

    <table class="ledger-table" aria-label=${t.energyTab}>
      <thead>
        <tr>
          <th scope="col">${t.ledgerStage}</th>
          <th scope="col">Q (kJ)</th>
          <th scope="col">W (kJ)</th>
          <th scope="col">ΔU (kJ)</th>
        </tr>
      </thead>
      <tbody>
        ${cycle.stageSummaries.map((row, idx) => {
          const active = !observation.complete && observation.stage === idx;
          return html`<tr
            class="ledger-row"
            ?data-active=${active}
            tabindex="0"
            @click=${() => onSelectStage(idx)}
            @keydown=${(e: KeyboardEvent) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onSelectStage(idx);
              }
            }}
          >
            <th scope="row">
              <span class=${`stage-dot ${cycle.stages[idx].contact}`}></span>
              ${t.stageCodes[idx]}
            </th>
            <td>${kJ(row.heat)}</td>
            <td>${kJ(row.work)}</td>
            <td>${kJ(row.deltaU)}</td>
          </tr>`;
        })}
        <tr class="ledger-total">
          <th scope="row">${t.ledgerTotal}</th>
          <td>${kJ(full.heatIn - full.heatOut)}</td>
          <td>${kJ(full.work)}</td>
          <td>0.00</td>
        </tr>
      </tbody>
    </table>
    <p class="panel-hint">${t.ledgerHint}</p>
  </div>`;
}
