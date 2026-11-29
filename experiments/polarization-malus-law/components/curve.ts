import { html, svg } from "lit";
import type { Messages } from "../locales/messages";
import {
  angleRange,
  clampAngle,
  comparisonAngles,
  evaluateSystem,
  transmission,
  type SystemState,
} from "../model/malus";

export const chartWidth = 344;
const left = 48;
const right = 324;
const top = 22;
const angleTicks = [0, 45, 90, 135, 180];
const intensityTicks = [0, 0.25, 0.5, 0.75, 1];
const xAt = (angle: number) => left + (angle / angleRange.max) * (right - left);

export interface CurveScrub {
  start(event: PointerEvent, angle: number | null): void;
  move(event: PointerEvent, angle: number | null): void;
  end(event: PointerEvent): void;
}

function angleFromEvent(event: PointerEvent) {
  const matrix = (
    event.currentTarget as SVGGraphicsElement
  ).ownerSVGElement?.getScreenCTM();
  if (!matrix) return null;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    matrix.inverse(),
  );
  return Math.round(
    clampAngle(((point.x - left) / (right - left)) * angleRange.max),
  );
}

function tracePoints(
  fn: (angle: number) => number,
  bottom: number,
  span: number,
) {
  return Array.from({ length: angleRange.max + 1 }, (_, angle) => {
    const x = xAt(angle).toFixed(2);
    const y = (bottom - fn(angle) * span).toFixed(2);
    return `${x},${y}`;
  }).join(" ");
}

export function curve(
  height: number,
  state: SystemState,
  samples: readonly number[],
  scrub: CurveScrub,
  t: Messages,
) {
  const viewHeight = Math.max(164, Math.round(height));
  const bottom = viewHeight - 38;
  const span = bottom - top;
  const yAt = (value: number) => bottom - value * span;

  const activeFn = (a: number) =>
    evaluateSystem(a, state.source, state.middleEnabled, state.middleAngle)
      .totalIntensity;
  const baselineFn = (a: number) =>
    state.afterP1Intensity * transmission(a).intensity;

  const activePoints = tracePoints(activeFn, bottom, span);
  const areaPoints = `${xAt(0)},${bottom} ${activePoints} ${xAt(angleRange.max)},${bottom}`;
  const baselinePoints = state.middleEnabled
    ? tracePoints(baselineFn, bottom, span)
    : "";

  const x = xAt(state.angle);
  const y = yAt(state.totalIntensity);

  return svg`<svg class="curve" viewBox=${`0 0 ${chartWidth} ${viewHeight}`} role="img"
    aria-label=${t.curve} data-angle=${state.angle} data-intensity=${state.totalIntensity}>
    <text class="chart-label" x=${left} y="14">
      ${state.source === "unpolarized" ? svg`I/I<tspan dy="2" font-size="8">in</tspan>` : "I/I₀"}
    </text>
    ${intensityTicks.map(
      (value) => svg`
      <line class="grid-line" x1=${left} x2=${right} y1=${yAt(value)} y2=${yAt(value)} />
      <text class="chart-label" x="42" y=${yAt(value) + 3.5} text-anchor="end">${100 * value}%</text>
    `,
    )}
    ${angleTicks.map(
      (tick) => svg`
      <line class="grid-line" x1=${xAt(tick)} x2=${xAt(tick)} y1=${top} y2=${bottom} />
      <text class="chart-label" x=${xAt(tick)} y=${bottom + 15} text-anchor="middle">${tick}°</text>
    `,
    )}
    <polygon class="curve-area" points=${areaPoints} />
    <path class="chart-axis" d=${`M ${left} ${top} V ${bottom} H ${right}`} />
    <text class="chart-label" x=${right} y=${viewHeight - 5} text-anchor="end">θ</text>
    ${
      state.middleEnabled
        ? svg`<polyline class="trace-baseline" points=${baselinePoints} />`
        : svg``
    }
    <polyline class="trace" points=${activePoints} />
    ${
      !state.middleEnabled
        ? comparisonAngles.map(
            (key) => svg`
              <circle class="comparison-dot" cx=${xAt(key)} cy=${yAt(activeFn(key))} r="3.4" />
            `,
          )
        : svg``
    }
    ${samples.map(
      (sampleAngle) => svg`
        <circle class="sample-dot" data-sample=${sampleAngle}
          cx=${xAt(sampleAngle)} cy=${yAt(activeFn(sampleAngle))} r="4.2" />
      `,
    )}
    <path class="chart-guide" d=${`M ${left} ${y} H ${x} V ${bottom}`} />
    <circle class="curve-marker" cx=${x} cy=${y} r="5" />
    <rect class="curve-hit" x=${left} y=${top} width=${right - left} height=${span}
      @pointerdown=${(event: PointerEvent) => scrub.start(event, angleFromEvent(event))}
      @pointermove=${(event: PointerEvent) => {
        if (
          (event.currentTarget as SVGElement).hasPointerCapture(event.pointerId)
        )
          scrub.move(event, angleFromEvent(event));
      }}
      @pointerup=${scrub.end}
      @pointercancel=${scrub.end}
      @lostpointercapture=${scrub.end} />
  </svg>`;
}

export function vectorView(state: SystemState, t: Messages) {
  const cx = 132;
  const cy = 96;
  const R = 68;

  const inRad = (state.incomingAngle * Math.PI) / 180;
  const anRad = (state.angle * Math.PI) / 180;

  // Screen coordinates: 0° is straight up (0, -1), clockwise positive (sin, -cos)
  const inLen = R * state.incomingAmplitude;
  const inX = cx + inLen * Math.sin(inRad);
  const inY = cy - inLen * Math.cos(inRad);

  const parLen = R * state.parallelComponent;
  const parX = cx + parLen * Math.sin(anRad);
  const parY = cy - parLen * Math.cos(anRad);

  const axisExtent = R + 12;
  const ax1X = cx - axisExtent * Math.sin(anRad);
  const ax1Y = cy + axisExtent * Math.cos(anRad);
  const ax2X = cx + axisExtent * Math.sin(anRad);
  const ax2Y = cy - axisExtent * Math.cos(anRad);

  const hasProjection =
    state.incomingAmplitude > 1e-4 &&
    Math.abs(state.parallelComponent) > 0.06 &&
    Math.abs(state.perpendicularComponent) > 0.06;

  // Right-angle corner marker at (parX, parY)
  let rightAnglePath = "";
  if (hasProjection) {
    const s = 7;
    const ux = Math.sign(state.parallelComponent) * Math.sin(anRad) * -1;
    const uy = Math.sign(state.parallelComponent) * -Math.cos(anRad) * -1;
    const vx = inX - parX;
    const vy = inY - parY;
    const vLen = Math.hypot(vx, vy) || 1;
    const wx = vx / vLen;
    const wy = vy / vLen;
    const p1x = parX + ux * s;
    const p1y = parY + uy * s;
    const p2x = p1x + wx * s;
    const p2y = p1y + wy * s;
    const p3x = parX + wx * s;
    const p3y = parY + wy * s;
    rightAnglePath = `M ${p1x.toFixed(1)} ${p1y.toFixed(1)} L ${p2x.toFixed(1)} ${p2y.toFixed(1)} L ${p3x.toFixed(1)} ${p3y.toFixed(1)}`;
  }

  const stageRows = [
    {
      name: t.stageP1,
      axis: "0°",
      amp: state.source === "unpolarized" ? "0.707" : "1.000",
      intensity: `${(100 * state.afterP1Intensity).toFixed(1)}%`,
    },
    ...(state.middleEnabled
      ? [
          {
            name: t.stageP2,
            axis: `${state.middleAngle}°`,
            amp: state.afterP2Amplitude.toFixed(3),
            intensity: `${(100 * state.afterP1Intensity * state.afterP2Intensity).toFixed(1)}%`,
          },
        ]
      : []),
    {
      name: t.stageP3,
      axis: `${state.angle}°`,
      amp: state.amplitude.toFixed(3),
      intensity: `${(100 * state.totalIntensity).toFixed(1)}%`,
    },
  ];

  return html`<div class="vector-panel">
    <svg
      class="vector-diagram"
      viewBox="0 0 344 190"
      role="img"
      aria-label=${t.vectorTab}
    >
      <defs>
        <marker
          id="vec-ink"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" class="vec-head-ink" />
        </marker>
        <marker
          id="vec-primary"
          viewBox="0 0 10 10"
          refX="8"
          refY="5"
          markerWidth="6"
          markerHeight="6"
          orient="auto-start-reverse"
        >
          <path d="M 1 1.5 L 9 5 L 1 8.5 z" class="vec-head-primary" />
        </marker>
      </defs>

      <!-- Reference unit circle & axes -->
      <circle class="vec-circle" cx=${cx} cy=${cy} r=${R} />
      <line
        class="vec-axis"
        x1=${cx - R - 14}
        y1=${cy}
        x2=${cx + R + 14}
        y2=${cy}
      />
      <line
        class="vec-axis"
        x1=${cx}
        y1=${cy - R - 14}
        x2=${cx}
        y2=${cy + R + 14}
      />

      <!-- Analyzer transmission axis -->
      <line
        class="vec-analyzer-axis"
        x1=${ax1X.toFixed(1)}
        y1=${ax1Y.toFixed(1)}
        x2=${ax2X.toFixed(1)}
        y2=${ax2Y.toFixed(1)}
      />

      <!-- Orthogonal projection guide (absorbed component E⊥) -->
      ${
        state.incomingAmplitude > 1e-4
          ? svg`<line class="vec-perp" x1=${inX.toFixed(1)} y1=${inY.toFixed(1)} x2=${parX.toFixed(1)} y2=${parY.toFixed(1)} />`
          : svg``
      }
      ${rightAnglePath ? svg`<path class="vec-right-angle" d=${rightAnglePath} />` : svg``}

      <!-- Incoming electric field vector -->
      ${
        inLen > 2
          ? svg`<line class="vec-incoming" x1=${cx} y1=${cy} x2=${inX.toFixed(1)} y2=${inY.toFixed(1)} marker-end="url(#vec-ink)" />`
          : svg``
      }

      <!-- Transmitted parallel component E∥ -->
      ${
        Math.abs(parLen) > 2
          ? svg`<line class="vec-parallel" x1=${cx} y1=${cy} x2=${parX.toFixed(1)} y2=${parY.toFixed(1)} marker-end="url(#vec-primary)" />`
          : svg`<circle class="vec-zero" cx=${cx} cy=${cy} r="3.5" />`
      }

      <!-- Right-side compact numeric breakdown -->
      <g class="vec-legend" transform="translate(226 42)">
        <text y="0" class="vec-k">Δθ = ${Math.abs(state.relativeAngle)}°</text>
        <line x1="0" y1="22" x2="18" y2="22" class="vec-incoming" />
        <text x="24" y="26" class="vec-v">
          E_in = ${state.incomingAmplitude.toFixed(3)}
        </text>
        <line x1="0" y1="48" x2="18" y2="48" class="vec-parallel" />
        <text x="24" y="52" class="vec-v primary">
          E∥ = ${Math.abs(state.parallelComponent).toFixed(3)}
        </text>
        <line x1="0" y1="74" x2="18" y2="74" class="vec-perp" />
        <text x="24" y="78" class="vec-v">
          E⊥ = ${Math.abs(state.perpendicularComponent).toFixed(3)}
        </text>
        <text x="0" y="108" class="vec-note">E∥² + E⊥² = E_in²</text>
      </g>
    </svg>

    <table class="stage-table" aria-label=${t.vectorTab}>
      <thead>
        <tr>
          <th scope="col">${t.stageHeader}</th>
          <th scope="col">${t.axisHeader}</th>
          <th scope="col">${t.ampHeader}</th>
          <th scope="col">${t.intHeader}</th>
        </tr>
      </thead>
      <tbody>
        ${stageRows.map(
          (row, idx) =>
            html`<tr class=${idx === stageRows.length - 1 ? "active" : ""}>
              <th scope="row">${row.name}</th>
              <td>${row.axis}</td>
              <td>${row.amp}</td>
              <td>${row.intensity}</td>
            </tr>`,
        )}
      </tbody>
    </table>
    <p class="panel-hint">${t.vectorCaption}</p>
  </div>`;
}
