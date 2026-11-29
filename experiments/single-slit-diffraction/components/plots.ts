import { html, svg } from "lit";
import { guard } from "lit/directives/guard.js";
import type { Messages } from "../locales/messages";
import {
  clamp,
  limits,
  minimum,
  profile,
  screenExtent,
  secondaryMaximum,
  width,
  type Parameters,
} from "../model/diffraction";

type Lane = "current" | "reference";
interface Horizontal {
  left: number;
  right: number;
}
interface Box extends Horizontal {
  top: number;
  bottom: number;
}
interface Scrub {
  start(event: PointerEvent, position: number | null): void;
  move(event: PointerEvent, position: number | null): void;
  end(event: PointerEvent): void;
}

const screenRange = { left: 43, right: 573 };
export const chartWidth = 344;
const chartRange = { left: 46, right: 322 };
const ticks = [-40, -20, 0, 20, 40];

const xAt = (position: number, view: Horizontal) =>
  view.left +
  ((position + screenExtent) / (2 * screenExtent)) * (view.right - view.left);

function screenPosition(event: PointerEvent, view: Horizontal) {
  const matrix = (
    event.currentTarget as SVGGraphicsElement
  ).ownerSVGElement?.getScreenCTM();
  if (!matrix) return null;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    matrix.inverse(),
  );
  return clamp(
    ((point.x - view.left) / (view.right - view.left)) * 2 * screenExtent -
      screenExtent,
    -screenExtent,
    screenExtent,
  );
}

function hit(box: Box, input: Scrub) {
  return svg`<rect class="position-hit" x=${box.left} y=${box.top} width=${box.right - box.left} height=${box.bottom - box.top}
    @pointerdown=${(event: PointerEvent) => input.start(event, screenPosition(event, box))}
    @pointermove=${(event: PointerEvent) => {
      if (
        (event.currentTarget as SVGElement).hasPointerCapture(event.pointerId)
      )
        input.move(event, screenPosition(event, box));
    }}
    @pointerup=${input.end} @pointercancel=${input.end} @lostpointercapture=${input.end} />`;
}

export function tint(wavelength: number) {
  const stops = [
    { wavelength: 400, hue: 266 },
    { wavelength: 460, hue: 222 },
    { wavelength: 490, hue: 174 },
    { wavelength: 550, hue: 104 },
    { wavelength: 580, hue: 54 },
    { wavelength: 620, hue: 14 },
    { wavelength: 700, hue: 0 },
  ];
  const last = stops.findIndex((stop) => stop.wavelength >= wavelength);
  if (last === 0) return "hsl(266 91% 65%)";
  const lower = stops[last - 1];
  const higher = stops[last];
  const hue =
    lower.hue +
    ((higher.hue - lower.hue) * (wavelength - lower.wavelength)) /
      (higher.wavelength - lower.wavelength);
  return `hsl(${hue.toFixed(1)} 92% 64%)`;
}

export function pattern(parameters: Parameters, lane: Lane) {
  const points = profile(parameters);
  const centralWidth = width(parameters);
  const color = tint(parameters.wavelength);
  return {
    first: centralWidth / 2,
    centralWidth,
    slit: parameters.slit,
    color,
    path: points
      .map(
        ({ position, intensity }) =>
          `${xAt(position, chartRange).toFixed(3)},${intensity.toFixed(6)}`,
      )
      .join(" "),
    gradient: svg`<linearGradient id=${`fringe-${lane}`} x1="0%" x2="100%" y1="0%" y2="0%" data-wavelength=${parameters.wavelength}>
      ${points.map(
        ({
          position,
          intensity,
        }) => svg`<stop offset=${(position + screenExtent) / (2 * screenExtent)} stop-color=${color}
        stop-opacity=${Math.sqrt(intensity)} />`,
      )}
    </linearGradient>`,
  };
}

type Pattern = ReturnType<typeof pattern>;

function opticalSchematic(settings: Parameters, current: Pattern) {
  const cy = 44;
  const slitX = 166;
  const distRatio =
    (settings.distance - limits.distance.min) /
    (limits.distance.max - limits.distance.min);
  const screenX = 360 + distRatio * 186;
  const slitHalf =
    1.8 +
    ((settings.slit - limits.slit.min) / (limits.slit.max - limits.slit.min)) *
      4.7;
  const spreadHalf = clamp(7 + (current.first / screenExtent) * 26, 8, 28);

  return svg`<g class="optics-schematic" aria-hidden="true">
    <line x1="56" x2=${screenX + 12} y1=${cy} y2=${cy} class="optic-axis" />
    <rect x="66" y=${cy - 12} width=${slitX - 68} height="24" fill=${current.color} fill-opacity="0.16" />
    ${[92, 114, 136].map((wx) => svg`<line x1=${wx} x2=${wx} y1=${cy - 14} y2=${cy + 14} stroke=${current.color} class="optic-wave" />`)}
    <polygon points=${`${slitX},${cy - slitHalf} ${screenX},${cy - spreadHalf} ${screenX},${cy + spreadHalf} ${slitX},${cy + slitHalf}`}
      fill=${current.color} fill-opacity="0.18" />
    <line x1=${slitX} x2=${screenX} y1=${cy - slitHalf} y2=${cy - spreadHalf} stroke=${current.color} class="optic-ray" />
    <line x1=${slitX} x2=${screenX} y1=${cy + slitHalf} y2=${cy + spreadHalf} stroke=${current.color} class="optic-ray" />
    <path d=${`M ${slitX} ${cy - 24} V ${cy - slitHalf} M ${slitX} ${cy + slitHalf} V ${cy + 24}`} class="optic-barrier" />
    <line x1=${screenX} x2=${screenX} y1=${cy - 28} y2=${cy + 28} class="optic-screen" />
    <line x1=${screenX} x2=${screenX} y1=${cy - spreadHalf} y2=${cy + spreadHalf} stroke=${current.color} class="optic-lobe" />
    <text x=${slitX} y=${cy + 36} text-anchor="middle" class="optic-caption">a = ${settings.slit} μm</text>
    <text x=${(slitX + screenX) / 2} y=${cy - 19} text-anchor="middle" class="optic-caption">L = ${settings.distance.toFixed(2)} m</text>
  </g>`;
}

function strip(
  lane: Lane,
  profileData: Pattern,
  intensity: number,
  top: number,
  cursor: number,
  guides: boolean,
  t: Messages,
) {
  const height = 50;
  const bottom = top + height;
  const leftMark = xAt(-profileData.first, screenRange);
  const rightMark = xAt(profileData.first, screenRange);
  return svg`<g class=${`strip ${lane}`} data-strip=${lane} data-probe-intensity=${intensity} data-width=${profileData.centralWidth}>
    <text x=${screenRange.left} y=${top - 9} class="strip-label">${t[lane]} · ${profileData.slit} μm</text>
    <text x=${screenRange.right} y=${top - 9} text-anchor="end" class="strip-meta">W = ${profileData.centralWidth.toFixed(2)} mm</text>
    <rect x=${screenRange.left} y=${top} width=${screenRange.right - screenRange.left} height=${height} rx="2" class="screen-base" />
    <rect x=${screenRange.left} y=${top} width=${screenRange.right - screenRange.left} height=${height} rx="2" fill=${`url(#fringe-${lane})`} />
    ${
      guides
        ? svg`
      <path class="minima-on-screen" d=${`M ${leftMark} ${top + 36} V ${bottom} M ${rightMark} ${top + 36} V ${bottom}`} />
      <path class="width-bracket" d=${`M ${leftMark} ${bottom + 4} V ${bottom + 11} H ${rightMark} V ${bottom + 4}`} />
    `
        : svg``
    }
    <line class="probe-light" x1=${cursor} x2=${cursor} y1=${top} y2=${bottom} />
  </g>`;
}

export function screen(
  settings: Parameters,
  current: Pattern,
  reference: Pattern,
  probe: number,
  intensities: readonly [number, number],
  guides: boolean,
  opticsDiagram: boolean,
  input: Scrub,
  t: Messages,
) {
  const cursor = xAt(probe, screenRange);
  const top1 = opticsDiagram ? 114 : 66;
  const top2 = opticsDiagram ? 202 : 172;
  return svg`<svg class="fringe-screen" viewBox="0 0 600 324" role="img" aria-label=${t.screen} data-probe=${probe}>
    <defs>${guard([current], () => current.gradient)}${guard([reference], () => reference.gradient)}</defs>
    ${opticsDiagram ? opticalSchematic(settings, current) : svg``}
    ${strip("current", current, intensities[0], top1, cursor, guides, t)}
    ${strip("reference", reference, intensities[1], top2, cursor, guides, t)}
    <line class="axis" x1=${screenRange.left} x2=${screenRange.right} y1="274" y2="274" />
    ${ticks.map(
      (position) => svg`
      <line class="axis" x1=${xAt(position, screenRange)} x2=${xAt(position, screenRange)} y1="274" y2="281" />
      <text class="axis-label" x=${xAt(position, screenRange)} y="297" text-anchor="middle">${position}</text>`,
    )}
    <path class="probe-indicator" d=${`M ${cursor - 5} 263 h 10 l -5 8 z`} />
    <text class="axis-label" x=${screenRange.right} y="314" text-anchor="end">x (mm)</text>
    ${hit({ ...screenRange, top: top1, bottom: 274 }, input)}
  </svg>`;
}

export function intensityChart(
  height: number,
  current: Pattern,
  reference: Pattern,
  probe: number,
  intensities: readonly [number, number],
  guides: boolean,
  input: Scrub,
  t: Messages,
) {
  const viewHeight = Math.max(156, Math.round(height));
  const plot = { ...chartRange, top: 21, bottom: viewHeight - 36 };
  const plotHeight = plot.bottom - plot.top;
  const yAt = (intensity: number) => plot.bottom - intensity * plotHeight;
  const cursor = xAt(probe, plot);
  return svg`<svg class="intensity-chart" viewBox=${`0 0 ${chartWidth} ${viewHeight}`} role="img" aria-label=${t.analysis} data-probe=${probe}>
    <text class="axis-label" x=${plot.left} y="14">I/I₀</text>
    ${
      guides
        ? svg`<rect class="central-region" x=${xAt(-current.first, plot)} y=${plot.top}
      width=${xAt(current.first, plot) - xAt(-current.first, plot)} height=${plotHeight} />`
        : svg``
    }
    ${[0, 0.25, 0.5, 0.75, 1].map(
      (value) => svg`
      <line class=${value === 0 ? "axis" : "grid-line"} x1=${plot.left} x2=${plot.right} y1=${yAt(value)} y2=${yAt(value)} />
      <text class="axis-label" x="39" y=${yAt(value) + 3.5} text-anchor="end">${value.toFixed(2)}</text>`,
    )}
    ${ticks.map(
      (position) => svg`
      <line class="grid-line" x1=${xAt(position, plot)} x2=${xAt(position, plot)} y1=${plot.top} y2=${plot.bottom} />
      <text class="axis-label" x=${xAt(position, plot)} y=${plot.bottom + 15} text-anchor="middle">${position}</text>`,
    )}
    <g transform=${`translate(0 ${plot.bottom}) scale(1 ${-plotHeight})`}>
      <polyline class="trace reference" points=${reference.path} />
      <polyline class="trace current" points=${current.path} />
    </g>
    <line class="chart-probe" x1=${cursor} x2=${cursor} y1=${plot.top} y2=${plot.bottom} />
    <circle class="reading reference" data-curve="reference" data-intensity=${intensities[1]} cx=${cursor} cy=${yAt(intensities[1])} r="4.8" />
    <circle class="reading current" data-curve="current" data-intensity=${intensities[0]} cx=${cursor} cy=${yAt(intensities[0])} r="3" />
    <text class="axis-label" x=${plot.right} y=${plot.bottom + 29} text-anchor="end">x (mm)</text>
    ${hit(plot, input)}
  </svg>`;
}

export function ordersTable(
  settings: Parameters,
  probe: number,
  onSelect: (position: number) => void,
  t: Messages,
) {
  const m1 = minimum(settings, 1);
  const m2 = minimum(settings, 2);
  const m3 = minimum(settings, 3);
  const s1 = secondaryMaximum(settings, 1);
  const s2 = secondaryMaximum(settings, 2);

  const rows = [
    {
      id: "dark-1",
      label: t.darkOrder(1),
      position: m1,
      betaPi: "1.00",
      intensity: 0,
    },
    {
      id: "max-1",
      label: t.sideMaxOrder(1),
      position: s1?.position ?? null,
      betaPi: "1.43",
      intensity: s1?.intensity ?? null,
    },
    {
      id: "dark-2",
      label: t.darkOrder(2),
      position: m2,
      betaPi: "2.00",
      intensity: 0,
    },
    {
      id: "max-2",
      label: t.sideMaxOrder(2),
      position: s2?.position ?? null,
      betaPi: "2.46",
      intensity: s2?.intensity ?? null,
    },
    {
      id: "dark-3",
      label: t.darkOrder(3),
      position: m3,
      betaPi: "3.00",
      intensity: 0,
    },
  ];

  return html`<div class="orders-panel">
    <table class="orders-table" aria-label=${t.ordersTab}>
      <thead>
        <tr>
          <th scope="col">${t.ordersKind}</th>
          <th scope="col">${t.ordersPos}</th>
          <th scope="col">${t.ordersBeta}</th>
          <th scope="col">${t.ordersIntensity}</th>
        </tr>
      </thead>
      <tbody>
        ${rows.map((row) => {
          const inScreen =
            row.position !== null && Math.abs(row.position) <= screenExtent;
          const active =
            inScreen &&
            row.position !== null &&
            Math.abs(Math.abs(probe) - row.position) < 0.08;
          return html`<tr
            class=${inScreen ? "order-row clickable" : "order-row disabled"}
            data-order=${row.id}
            ?data-active=${active}
            tabindex=${inScreen ? "0" : "-1"}
            @click=${() => {
              if (inScreen && row.position !== null) onSelect(row.position);
            }}
            @keydown=${(event: KeyboardEvent) => {
              if (
                inScreen &&
                row.position !== null &&
                (event.key === "Enter" || event.key === " ")
              ) {
                event.preventDefault();
                onSelect(row.position);
              }
            }}
          >
            <th scope="row">${row.label}</th>
            <td>
              ${
                row.position === null
                  ? "—"
                  : `±${row.position.toFixed(2)}${inScreen ? "" : "*"}`
              }
            </td>
            <td>${row.betaPi}</td>
            <td>${row.intensity === null ? "—" : row.intensity.toFixed(4)}</td>
          </tr>`;
        })}
      </tbody>
    </table>
    <p class="panel-hint">${t.ordersHint}</p>
  </div>`;
}
