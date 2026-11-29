import { svg } from "lit";
import type { Messages } from "../locales/messages";
import {
  currentLimit,
  tracks,
  type Observation,
  type Settings,
  type Track,
} from "../model/photoelectric";

const cathode = 208;
const collector = 499;
const travel = collector - cathode;

function rayHue(frequency: number) {
  const stops = [
    [420, 2],
    [500, 39],
    [550, 108],
    [650, 208],
    [750, 254],
    [800, 268],
  ];
  const next = stops.findIndex(([edge]) => edge >= frequency);
  if (next <= 0) return next === 0 ? 2 : 268;
  const [a, first] = stops[next - 1];
  const [b, last] = stops[next];
  return first + ((last - first) * (frequency - a)) / (b - a);
}

function trajectory(track: Track, index: number) {
  const y = 92 + index * 8.3;
  const x = cathode + track.distance * travel;
  if (track.reachesCollector)
    return svg`
    <path class="electron arrival" d=${`M ${cathode} ${y} H ${collector - 2} m -5 -3 l 5 3 -5 3`} />`;
  const turn = Math.min(5, (x - cathode) / 2);
  return svg`
    <path class="electron returned" d=${`M ${cathode} ${y} H ${x - turn} Q ${x} ${y} ${x} ${y + 2.2} Q ${x} ${y + 4.4} ${x - turn} ${y + 4.4} H ${cathode}`} />`;
}

export function tube(
  settings: Settings,
  observation: Observation,
  meter: string,
  t: Messages,
) {
  const { frequency, intensity, reverse } = settings;
  const rays = tracks(observation, reverse);
  const light = `hsl(${rayHue(frequency)} 67% 53%)`;
  return svg`<svg class="tube-scene" viewBox="15 0 620 304" role="img" aria-label=${t.apparatus}
    data-current=${observation.current} data-status=${observation.status}>
    <path class="wire" d="M201 158 V239 H282 M334 239 H439 M485 239 H506 V158" />
    <rect class="tube-glass" x="137" y="42" width="432" height="151" rx="30" />
    <path class="tube-highlight" d="M161 65 Q169 53 185 53 H511" />
    <rect class="electrode" x="194" y="78" width="14" height="100" rx="2" />
    <rect class="electrode" x="499" y="78" width="14" height="100" rx="2" />
    ${
      reverse > 0
        ? svg`
      <text class="symbol" x="201" y="71" text-anchor="middle">+</text>
      <text class="symbol" x="506" y="71" text-anchor="middle">−</text>
    `
        : svg``
    }
    <text class="station" x="201" y="213" text-anchor="middle">${t.cathode}</text>
    <text class="station" x="506" y="213" text-anchor="middle">${t.collector}</text>
    <path class="light-beam" style=${`--beam:${light}`} opacity=${Math.sqrt(intensity / 100)}
      d="M310 29 213 103 m9-13-9 13 15-2 M331 32 213 134 m10-13-10 13 16-3" />
    <rect class="emitter" x="302" y="16" width="39" height="14" rx="3" />
    <text class="station" x="353" y="27">${t.source}</text>
    <g class="electron-paths" opacity=${Math.min(1, 0.2 + Math.sqrt(observation.zeroBias / currentLimit))}>
      ${rays.map(trajectory)}
    </g>
    <rect class="instrument" x="282" y="224" width="52" height="30" rx="3" />
    <text class="symbol" x="308" y="245" text-anchor="middle">Uᵣ</text>
    <text class="station number" x="308" y="275" text-anchor="middle">${reverse.toFixed(3)} V</text>
    <circle class="instrument ammeter" cx="462" cy="239" r="23" />
    <text class="symbol" x="462" y="245" text-anchor="middle">I</text>
    <text class="station number" x="462" y="275" text-anchor="middle">${meter}</text>
  </svg>`;
}
