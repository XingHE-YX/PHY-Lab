import { svg } from "lit";
import type { Messages } from "../locales/messages";
import type { Observation, Settings } from "../model/carnot";

const floor = 251;
const cylinderLeft = 207;
const cylinderRight = 391;
const cylinderCenter = (cylinderLeft + cylinderRight) / 2;
const dots = Array.from({ length: 32 }, (_, i) => ({
  x: cylinderLeft + 12 + ((i * 67 + 19) % 160),
  height: (12 + ((i * 43 + 21) % 82)) / 100,
}));

export const pistonY = (volume: number, max: number) =>
  floor - 2 - (157 * volume) / max;

export function localY(event: PointerEvent) {
  const matrix = (
    event.currentTarget as SVGElement
  ).ownerSVGElement?.getScreenCTM();
  return matrix
    ? new DOMPoint(event.clientX, event.clientY).matrixTransform(
        matrix.inverse(),
      ).y
    : null;
}

interface PistonInput {
  start(event: PointerEvent): void;
  move(event: PointerEvent): void;
  end(event: PointerEvent): void;
}

export function piston(
  observation: Observation,
  settings: Settings,
  max: number,
  input: PistonInput,
  t: Messages,
) {
  const { point, process, complete } = observation;
  const headY = pistonY(point.volume, max);
  const hue =
    209 -
    (194 * (point.temperature - settings.cold)) /
      (settings.hot - settings.cold);
  const contact = complete ? null : process.contact;
  return svg`<svg class="piston" viewBox="30 32 550 258" role="img" aria-label=${t.setup}
    data-volume=${point.volume} data-temperature=${point.temperature}>
    <path class="bench" d="M171 251H429" />
    <rect class="cylinder" x=${cylinderLeft} y="74" width="184" height="177" rx="5" />
    <rect class="gas" x=${cylinderLeft + 2} y=${headY} width="180" height=${floor - 2 - headY}
      style=${`--gas-color:hsl(${hue} 65% 55%)`} />
    <g class="molecules" style=${`--gas-color:hsl(${hue} 58% 51%)`}>
      ${dots.map(({ x, height }) => svg`<circle cx=${x} cy=${headY + (floor - headY) * height} r="2" />`)}
    </g>
    <path class="cylinder-rails" d="M207 75v176h184V75" />
    <rect class="rod" x=${cylinderCenter - 6} y=${headY - 42} width="12" height="42" />
    <rect class="handle" x=${cylinderCenter - 22} y=${headY - 46} width="44" height="7" rx="2" />
    <rect class="piston-head" x=${cylinderLeft - 4} y=${headY - 5} width="192" height="10" rx="2" />
    <path class="handle-lines" d=${`M 290 ${headY} h 4 m 3 0 h 4 m 3 0 h 4`} />
    <text class="graphic-label piston-label" x="414" y=${headY + 4}>${t.piston}</text>

    ${
      contact
        ? svg`
      <g class="work-flow" data-flow=${process.expanding ? "out" : "in"}>
        <path d=${process.expanding ? "M 149 169 V 111 m -5 6 l 5 -6 l 5 6" : "M 149 111 V 169 m -5 -6 l 5 6 l 5 -6"} />
        <text x="149" y="99" text-anchor="middle">W ${process.expanding ? "+" : "−"}</text>
        <text class="graphic-label" x="149" y="189" text-anchor="middle">${process.expanding ? t.expands : t.compresses}</text>
      </g>
      <g class=${`thermal-flow ${contact}`} data-contact=${contact}>
        <rect x="458" y="215" width="103" height="49" rx="3" />
        <text x="509.5" y="235" text-anchor="middle">${t.contact[contact]}</text>
        ${
          contact === "insulated"
            ? svg`<text x="509.5" y="253" text-anchor="middle">Q = 0</text>`
            : svg`
          <path d=${contact === "hot" ? "M 455 242 H 401 m 6 -5 l -6 5 l 6 5" : "M 401 242 H 455 m -6 -5 l 6 5 l -6 5"} />
          <text x="509.5" y="253" text-anchor="middle">Q ${contact === "hot" ? "+" : "−"}</text>
        `
        }
      </g>
    `
        : svg``
    }
    <rect class="piston-hit" x=${cylinderLeft - 4} y=${headY - 11} width="192" height="22" rx="2"
      @pointerdown=${input.start} @pointermove=${input.move} @pointerup=${input.end}
      @pointercancel=${input.end} @lostpointercapture=${input.end} />
  </svg>`;
}
