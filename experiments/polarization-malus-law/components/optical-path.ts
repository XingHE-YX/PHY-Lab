import { svg } from "lit";
import type { Messages } from "../locales/messages";

const analyzer = { x: 340, y: 158, radius: 70 };
const glassRadius = 48;
const grooves = [-36, -24, -12, 12, 24, 36]
  .map((x) => {
    const edge = Math.sqrt(glassRadius ** 2 - x ** 2);
    return `M ${x} ${-edge} V ${edge}`;
  })
  .join(" ");

interface RotationInput {
  start(event: PointerEvent): void;
  move(event: PointerEvent): void;
  end(event: PointerEvent): void;
}

function rimTicks() {
  return Array.from({ length: 24 }, (_, index) => {
    const major = index % 3 === 0;
    return svg`<line
      class=${major ? "rim-tick major" : "rim-tick"}
      transform=${`rotate(${index * 15})`}
      x1="0" y1=${-analyzer.radius + (major ? 11 : 7)} x2="0" y2=${-analyzer.radius + 3}
    />`;
  });
}

function glass() {
  return svg`<circle class="glass" r=${glassRadius} />
    <path d=${grooves} class="glass-grooves" />
    <path d="M 0 -41 V 41" class="transmission-axis" />`;
}

function arc(angle: number) {
  const radius = 37;
  const radians = (angle * Math.PI) / 180;
  return `M 0 ${-radius} A ${radius} ${radius} 0 0 1 ${radius * Math.sin(radians)} ${-radius * Math.cos(radians)}`;
}

export function pointerDirection(event: PointerEvent) {
  const matrix = (
    event.currentTarget as SVGElement
  ).ownerSVGElement?.getScreenCTM();
  if (!matrix) return null;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    matrix.inverse(),
  );
  const dx = point.x - analyzer.x;
  const dy = point.y - analyzer.y;
  if (Math.hypot(dx, dy) < 12) return null;
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

export function opticalPath(
  angle: number,
  intensity: number,
  input: RotationInput,
  t: Messages,
) {
  return svg`<svg class="optical-path" viewBox="32 44 616 263" role="img" aria-label=${t.setup}
    data-angle=${angle} data-intensity=${intensity}>
    <line class="bench" x1="59" y1="239" x2="621" y2="239" />
    <path class="mount" d="M 119 209 h 26 v 30 h -26 Z M 327 220 h 26 v 19 h -26 Z M 535 210 h 26 v 29 h -26 Z" />
    <line class="optical-axis" x1="70" y1=${analyzer.y} x2="610" y2=${analyzer.y} />
    <path class="beam" d="M 183 158 H 275 M 229 153 L 235 158 L 229 163" />
    <text class="beam-label" x="225" y="143" text-anchor="middle">I₀</text>
    <path class="beam" opacity=${intensity} d="M 406 158 H 497 M 446 153 L 452 158 L 446 163" />
    <text class="beam-label" x="449" y="143" text-anchor="middle">I</text>

    <g transform="translate(132 158)">
      <circle class="ring" r="55" />
      ${glass()}
    </g>
    <g transform=${`translate(${analyzer.x} ${analyzer.y})`}>
      <circle class="ring analyzer-ring" r=${analyzer.radius} />
      ${rimTicks()}
      <g data-analyzer-axis=${angle} transform=${`rotate(${angle})`}>
        ${glass()}
        <circle class="rim-grip" cy="-63" r="5.5" />
      </g>
      <line class="reference-axis" x1="0" y1="-56" x2="0" y2="56" />
      ${angle > 0 ? svg`<path class="angle-arc" d=${arc(angle)} />` : svg``}
    </g>

    <rect class="screen-frame" x="489" y="101" width="118" height="114" rx="4" />
    <rect class="screen-glass" x="498" y="110" width="100" height="96" rx="2" />
    <rect class="transmitted-spot" x="498" y="110" width="100" height="96" rx="2" opacity=${intensity} />

    <text class="station-label" x="132" y="268" text-anchor="middle">${t.polarizer}</text>
    <text class="station-label" x="340" y="268" text-anchor="middle">${t.analyzer}</text>
    <text class="station-label" x="548" y="268" text-anchor="middle">${t.screen}</text>
    <text class="station-note" x="132" y="290" text-anchor="middle">${t.fixedAxis}</text>
    <text class="station-note" x="340" y="290" text-anchor="middle">θ = ${angle}°</text>

    <circle class="analyzer-hit" cx=${analyzer.x} cy=${analyzer.y} r=${analyzer.radius + 8}
      @pointerdown=${input.start} @pointermove=${input.move}
      @pointerup=${input.end} @pointercancel=${input.end} @lostpointercapture=${input.end} />
  </svg>`;
}
