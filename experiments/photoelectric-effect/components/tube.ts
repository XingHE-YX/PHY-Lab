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

export function rayHue(frequency: number) {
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

export function rayColor(frequency: number) {
  return `hsl(${rayHue(frequency).toFixed(1)} 72% 54%)`;
}

function trajectory(track: Track, index: number) {
  const y = 90 + index * 8.2;
  const x = cathode + track.distance * travel;
  if (track.reachesCollector)
    return svg`
    <path class="electron arrival" d=${`M ${cathode} ${y} H ${collector - 2} m -5 -3 l 5 3 -5 3`} />`;
  const turn = Math.min(5, (x - cathode) / 2);
  return svg`
    <path class="electron returned" d=${`M ${cathode} ${y} H ${x - turn} Q ${x} ${y} ${x} ${y + 2.2} Q ${x} ${y + 4.4} ${x - turn} ${y + 4.4} H ${cathode}`} />`;
}

function photonPackets(intensity: number, lightColor: string, time: number) {
  if (intensity <= 0) return svg``;
  const count = Math.max(2, Math.round(2 + (intensity / 100) * 6));
  const lanes = [
    { x0: 309, y0: 29, x1: 210, y1: 96 },
    { x0: 321, y0: 30, x1: 210, y1: 122 },
    { x0: 332, y0: 31, x1: 210, y1: 148 },
  ];
  return svg`<g class="photon-packets" style=${`--beam:${lightColor}`}>
    ${Array.from({ length: count }, (_, i) => {
      const lane = lanes[i % lanes.length];
      const phase = (time * 0.85 + i / count) % 1;
      const cx = lane.x0 + (lane.x1 - lane.x0) * phase;
      const cy = lane.y0 + (lane.y1 - lane.y0) * phase;
      const angle =
        (Math.atan2(lane.y1 - lane.y0, lane.x1 - lane.x0) * 180) / Math.PI;
      const alpha = Math.sin(Math.PI * phase) ** 0.35;
      return svg`<g transform=${`translate(${cx.toFixed(1)} ${cy.toFixed(1)}) rotate(${angle.toFixed(1)})`} opacity=${alpha.toFixed(2)}>
        <path class="photon-wave" d="M -11 0 q 2.75 -3.6 5.5 0 t 5.5 0 t 5.5 0 t 5.5 0" />
        <circle class="photon-core" cx="11" cy="0" r="2.2" />
      </g>`;
    })}
  </g>`;
}

function movingElectrons(rays: readonly Track[], time: number) {
  if (rays.length === 0) return svg``;
  return svg`<g class="electron-particles">
    ${rays.map((track, index) => {
      const yBase = 90 + index * 8.2;
      const phase = (time * 0.72 + ((index * 0.29) % 1)) % 1;
      let ex: number;
      let ey: number;
      if (track.reachesCollector) {
        // Decelerating flight across gap
        const progress = 1 - (1 - phase) ** 1.35;
        ex = cathode + 4 + progress * (travel - 8);
        ey = yBase;
      } else {
        // Parabolic out-and-back turnaround under retarding field
        const maxDist = Math.max(8, track.distance * travel);
        ex = cathode + 3 + 4 * maxDist * phase * (1 - phase);
        ey = phase <= 0.5 ? yBase : yBase + 4.4;
      }
      return svg`<circle
        class=${track.reachesCollector ? "electron-dot arrival-dot" : "electron-dot returned-dot"}
        cx=${ex.toFixed(1)}
        cy=${ey.toFixed(1)}
        r="2.8"
      />`;
    })}
  </g>`;
}

export function tube(
  settings: Settings,
  observation: Observation,
  meter: string,
  showParticles: boolean,
  showTracks: boolean,
  animTime: number,
  t: Messages,
) {
  const { frequency, intensity, reverse } = settings;
  const rays = tracks(observation, reverse);
  const light = rayColor(frequency);
  const beamOpacity = Math.sqrt(intensity / 100);
  const needleRatio = Math.min(1, observation.current / currentLimit);
  const needleDeg = -112 + needleRatio * 224;

  return svg`<svg class="tube-scene" viewBox="15 0 620 296" role="img" aria-label=${t.apparatus}
    data-current=${observation.current} data-status=${observation.status}>
    <defs>
      <linearGradient id="beam-cone-grad" x1="100%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stop-color=${light} stop-opacity="0.34" />
        <stop offset="100%" stop-color=${light} stop-opacity="0.06" />
      </linearGradient>
    </defs>

    <!-- External circuit wiring -->
    <path class="wire" d="M201 158 V236 H276 M340 236 H436 M488 236 H506 V158" />

    <!-- Vacuum glass tube -->
    <rect class="tube-glass" x="137" y="42" width="432" height="150" rx="30" />
    <path class="tube-highlight" d="M161 64 Q169 52 185 52 H511" />

    <!-- Soft incident light cone -->
    ${
      intensity > 0
        ? svg`<polygon class="beam-cone" points="306,29 336,29 210,162 210,88"
            fill="url(#beam-cone-grad)" opacity=${beamOpacity.toFixed(2)} />`
        : svg``
    }

    <!-- Electrodes -->
    <rect class="electrode cathode-plate" x="194" y="77" width="14" height="100" rx="2" />
    <rect class="electrode" x="499" y="77" width="14" height="100" rx="2" />
    <text class="metal-tag" x="179" y="131" text-anchor="end">${observation.metal.symbol}</text>

    ${
      reverse > 0
        ? svg`
      <text class="symbol polarity-pos" x="201" y="70" text-anchor="middle">+</text>
      <text class="symbol polarity-neg" x="506" y="70" text-anchor="middle">−</text>
    `
        : svg``
    }

    <text class="station" x="201" y="211" text-anchor="middle">${t.cathode}</text>
    <text class="station" x="506" y="211" text-anchor="middle">${t.collector}</text>

    <!-- Static beam rays + animated photon wavelets -->
    <path class="light-beam" style=${`--beam:${light}`} opacity=${(beamOpacity * 0.72).toFixed(2)}
      d="M310 29 213 102 m9-13-9 13 15-2 M331 32 213 133 m10-13-10 13 16-3" />
    ${showParticles ? photonPackets(intensity, light, animTime) : svg``}

    <!-- Lamp housing -->
    <rect class="emitter" x="302" y="15" width="39" height="14" rx="3" />
    <text class="station" x="353" y="26">${t.source}</text>

    <!-- Electron trajectories & moving particles -->
    ${
      showTracks
        ? svg`<g class="electron-paths" opacity=${Math.min(1, 0.25 + Math.sqrt(observation.zeroBias / currentLimit)).toFixed(2)}>
            ${rays.map(trajectory)}
          </g>`
        : svg``
    }
    ${showParticles ? movingElectrons(rays, animTime) : svg``}

    <!-- Variable retarding voltage supply -->
    <g class="supply" transform="translate(308 236)">
      <rect class="instrument" x="-32" y="-17" width="64" height="34" rx="4" />
      <line class="bat-long" x1="-10" y1="-9" x2="-10" y2="9" />
      <line class="bat-short" x1="-2" y1="-5" x2="-2" y2="5" />
      <text class="symbol supply-sym" x="14" y="5" text-anchor="middle">Uᵣ</text>
    </g>
    <text class="station number" x="308" y="274" text-anchor="middle">${reverse.toFixed(3)} V</text>

    <!-- Live deflecting microammeter -->
    <g class="ammeter-dial" transform="translate(462 236)">
      <circle class="instrument ammeter" r="25" />
      ${Array.from({ length: 7 }, (_, i) => {
        const deg = -112 + (i * 224) / 6;
        return svg`<line class="dial-tick" x1="0" y1="-21" x2="0" y2="-16.5" transform=${`rotate(${deg.toFixed(1)})`} />`;
      })}
      <line class="dial-needle" x1="0" y1="3" x2="0" y2="-16" transform=${`rotate(${needleDeg.toFixed(1)})`} />
      <circle class="dial-hub" r="2.8" />
      <text class="dial-unit" y="14" text-anchor="middle">μA</text>
    </g>
    <text class="station number" x="462" y="274" text-anchor="middle">${meter}</text>
  </svg>`;
}
