import { svg } from "lit";
import type { Messages } from "../locales/messages";
import type { Observation, Settings } from "../model/carnot";

const floor = 236;
const cylinderTop = 66;
const cylinderLeft = 198;
const cylinderRight = 374;
const cylinderWidth = cylinderRight - cylinderLeft;
const cylinderCenter = (cylinderLeft + cylinderRight) / 2;

const moleculeSeeds = Array.from({ length: 34 }, (_, i) => ({
  u0: ((i * 37 + 13) % 97) / 97,
  v0: ((i * 53 + 29) % 89) / 89,
  vx: (((i * 23 + 7) % 19) - 9.5) / 10 || 0.45,
  vy: (((i * 31 + 11) % 17) - 8.5) / 10 || -0.55,
}));

function triangleWave(value: number) {
  const mod = ((value % 2) + 2) % 2;
  return mod <= 1 ? mod : 2 - mod;
}

export const pistonY = (volume: number, max: number) =>
  floor - 3 - (146 * volume) / max;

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
  maxVolume: number,
  maxPressure: number,
  showMolecules: boolean,
  showFlows: boolean,
  molTime: number,
  input: PistonInput,
  t: Messages,
) {
  const { point, process, complete } = observation;
  const headY = pistonY(point.volume, maxVolume);
  const tempRatio =
    (point.temperature - settings.cold) /
    Math.max(1, settings.hot - settings.cold);
  const hue = 212 - 196 * Math.max(0, Math.min(1, tempRatio));
  const contact = complete ? null : process.contact;
  const isIsochoric = process.kind === "isochoric";

  // Thermal speed scales as sqrt(T / 300 K)
  const speed = Math.sqrt(point.temperature / 300) * 0.55;
  const chamberTop = headY + 7;
  const chamberBottom = floor - 7;
  const chamberH = Math.max(10, chamberBottom - chamberTop);
  const chamberW = cylinderWidth - 16;

  // Analog pressure gauge needle angle (-125° to +125°)
  const gaugeRatio = Math.max(0, Math.min(1, point.pressure / maxPressure));
  const needleDeg = -125 + gaugeRatio * 250;

  // Thermometer column
  const thermBottom = 200;
  const thermTop = 86;
  const thermFillH = Math.max(
    8,
    (thermBottom - thermTop) *
      (0.12 + 0.88 * Math.max(0, Math.min(1, tempRatio))),
  );

  return svg`<svg class="piston" viewBox="22 20 556 278" role="img" aria-label=${t.setup}
    data-volume=${point.volume} data-temperature=${point.temperature}>
    <defs>
      <linearGradient id="gas-chamber-grad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color=${`hsl(${hue.toFixed(1)} 72% 56%)`} stop-opacity="0.16" />
        <stop offset="100%" stop-color=${`hsl(${hue.toFixed(1)} 72% 52%)`} stop-opacity="0.34" />
      </linearGradient>
      <pattern id="insulation-hatch" width="8" height="8" patternUnits="userSpaceOnUse" patternTransform="rotate(45)">
        <line x1="0" y1="0" x2="0" y2="8" stroke="var(--muted)" stroke-width="1.6" stroke-opacity="0.45" />
      </pattern>
    </defs>

    <!-- Pressure gauge on left -->
    <g class="gauge" transform="translate(104 102)" aria-hidden="true">
      <circle class="gauge-face" r="34" />
      ${Array.from({ length: 9 }, (_, idx) => {
        const deg = -125 + idx * 31.25;
        return svg`<line class="gauge-tick" x1="0" y1="-29" x2="0" y2=${idx % 2 === 0 ? -23 : -26} transform=${`rotate(${deg})`} />`;
      })}
      <line class="gauge-needle" x1="0" y1="5" x2="0" y2="-23" transform=${`rotate(${needleDeg.toFixed(1)})`} />
      <circle class="gauge-hub" r="3.5" />
      <text class="gauge-unit" y="18" text-anchor="middle">P</text>
      <text class="gauge-value" y="49" text-anchor="middle">${point.pressure.toFixed(0)} kPa</text>
    </g>

    <!-- Thermometer on right -->
    <g class="thermometer" transform="translate(432 0)" aria-hidden="true">
      <rect class="therm-body" x="-6" y=${thermTop - 4} width="12" height=${thermBottom - thermTop + 12} rx="6" />
      <rect class="therm-fill" x="-3.5" y=${thermBottom - thermFillH} width="7" height=${thermFillH + 6} rx="3.5"
        fill=${`hsl(${hue.toFixed(1)} 68% 52%)`} />
      <circle class="therm-bulb" cx="0" cy=${thermBottom + 10} r="9"
        fill=${`hsl(${hue.toFixed(1)} 68% 52%)`} />
      ${[0, 0.5, 1].map((f) => {
        const ty = thermBottom - f * (thermBottom - thermTop);
        return svg`<line class="therm-tick" x1="8" y1=${ty} x2="14" y2=${ty} />`;
      })}
      <text class="therm-label" x="18" y=${thermTop + 3}>${settings.hot} K</text>
      <text class="therm-label" x="18" y=${thermBottom + 3}>${settings.cold} K</text>
      <text class="therm-value" x="0" y=${thermBottom + 34} text-anchor="middle">${point.temperature.toFixed(0)} K</text>
    </g>

    <!-- Cylinder chamber & walls -->
    <path class="bench" d="M168 238H404" />
    <rect class="cylinder" x=${cylinderLeft} y=${cylinderTop} width=${cylinderWidth} height=${floor - cylinderTop} rx="5" />
    <rect class="gas" x=${cylinderLeft + 2} y=${headY} width=${cylinderWidth - 4} height=${Math.max(2, floor - 2 - headY)}
      fill="url(#gas-chamber-grad)" />

    <!-- Animated gas molecules -->
    ${
      showMolecules
        ? svg`<g class="molecules" style=${`--gas-color:hsl(${hue.toFixed(1)} 64% 50%)`}>
            ${moleculeSeeds.map((seed) => {
              const mx =
                cylinderLeft +
                8 +
                triangleWave(seed.u0 + seed.vx * speed * molTime) * chamberW;
              const my =
                chamberTop +
                triangleWave(seed.v0 + seed.vy * speed * molTime) * chamberH;
              return svg`<circle cx=${mx.toFixed(1)} cy=${my.toFixed(1)} r="2.2" />`;
            })}
          </g>`
        : svg``
    }

    <!-- Adiabatic insulating jacket overlay when insulated -->
    ${
      contact === "insulated"
        ? svg`<g class="insulation-jacket" aria-hidden="true">
            <rect x=${cylinderLeft - 8} y=${cylinderTop + 28} width="8" height=${floor - cylinderTop - 28} fill="url(#insulation-hatch)" stroke="var(--muted)" stroke-width="1" />
            <rect x=${cylinderRight} y=${cylinderTop + 28} width="8" height=${floor - cylinderTop - 28} fill="url(#insulation-hatch)" stroke="var(--muted)" stroke-width="1" />
          </g>`
        : svg``
    }

    <path class="cylinder-rails" d=${`M${cylinderLeft} ${cylinderTop + 1}v${floor - cylinderTop - 1}h${cylinderWidth}V${cylinderTop + 1}`} />

    <!-- Piston rod, handle and head -->
    <rect class="rod" x=${cylinderCenter - 6} y=${headY - 38} width="12" height="38" />
    <rect class="handle" x=${cylinderCenter - 22} y=${headY - 43} width="44" height="7" rx="2" />
    <rect class="piston-head" x=${cylinderLeft - 4} y=${headY - 5} width=${cylinderWidth + 8} height="10" rx="2" />
    <path class="handle-lines" d=${`M ${cylinderCenter - 9} ${headY} h 4 m 3 0 h 4 m 3 0 h 4`} />

    <!-- Volume scale ticks on cylinder left wall -->
    ${[0.25, 0.5, 0.75, 1].map((frac) => {
      const ty = floor - 3 - 146 * frac;
      return svg`<line class="vol-tick" x1=${cylinderLeft - 5} y1=${ty.toFixed(1)} x2=${cylinderLeft} y2=${ty.toFixed(1)} />`;
    })}

    <!-- Work flow indicator (left bottom) -->
    ${
      contact && showFlows
        ? svg`
      <g class="work-flow" data-flow=${isIsochoric ? "none" : process.expanding ? "out" : "in"}>
        ${
          isIsochoric
            ? svg`
              <rect class="lock-box" x="62" y="190" width="84" height="24" rx="3" />
              <text x="104" y="206" text-anchor="middle">W = 0</text>
              <text class="graphic-label" x="104" y="230" text-anchor="middle">${t.isochoricLock}</text>
            `
            : svg`
              <path d=${process.expanding ? "M 104 226 V 184 m -5 6 l 5 -6 l 5 6" : "M 104 184 V 226 m -5 -6 l 5 6 l 5 -6"} />
              <text x="104" y="177" text-anchor="middle">W ${process.expanding ? "+" : "−"}</text>
              <text class="graphic-label" x="104" y="244" text-anchor="middle">${process.expanding ? t.expands : t.compresses}</text>
            `
        }
      </g>
    `
        : svg``
    }

    <!-- Physical Thermal Reservoir / Insulating Base directly under cylinder -->
    ${
      contact
        ? svg`
      <g class=${`thermal-flow ${contact}`} data-contact=${contact}>
        <rect class="reservoir-base" x=${cylinderLeft - 6} y="242" width=${cylinderWidth + 12} height="34" rx="4" />
        ${
          contact === "insulated"
            ? svg`<rect x=${cylinderLeft - 4} y="244" width=${cylinderWidth + 8} height="30" rx="3" fill="url(#insulation-hatch)" />`
            : showFlows
              ? svg`
                ${[-52, 0, 52].map(
                  (dx) =>
                    svg`<path class="heat-flux" d=${
                      contact === "hot"
                        ? `M ${cylinderCenter + dx} 248 V 226 m -4 5 l 4 -5 l 4 5`
                        : `M ${cylinderCenter + dx} 226 V 248 m -4 -5 l 4 5 l 4 -5`
                    } />`,
                )}
              `
              : svg``
        }
        <text class="reservoir-title" x=${cylinderCenter} y="263" text-anchor="middle">
          ${t.contact[contact]} · ${contact === "insulated" ? "Q = 0" : contact === "hot" ? "Q +" : "Q −"}
        </text>
      </g>
    `
        : svg`
      <g class="reservoir-idle" aria-hidden="true">
        <rect class="reservoir-base idle" x=${cylinderLeft - 6} y="242" width=${cylinderWidth + 12} height="34" rx="4" />
        <text class="reservoir-title" x=${cylinderCenter} y="263" text-anchor="middle">${t.completed}</text>
      </g>
    `
    }

    <rect class="piston-hit" x=${cylinderLeft - 4} y=${headY - 12} width=${cylinderWidth + 8} height="24" rx="2"
      @pointerdown=${input.start} @pointermove=${input.move} @pointerup=${input.end}
      @pointercancel=${input.end} @lostpointercapture=${input.end} />
  </svg>`;
}
