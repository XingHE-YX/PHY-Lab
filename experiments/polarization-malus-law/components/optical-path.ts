import { svg } from "lit";
import type { Messages } from "../locales/messages";
import type { SystemState } from "../model/malus";

export type RotatableFilter = "analyzer" | "middle";

export interface RotationInput {
  start(event: PointerEvent, filter: RotatableFilter): void;
  move(event: PointerEvent): void;
  end(event: PointerEvent): void;
}

const axisY = 154;

export function filterGeometry(middleEnabled: boolean) {
  return middleEnabled
    ? {
        p1: { x: 96, y: axisY, radius: 40, glass: 28 },
        p2: { x: 238, y: axisY, radius: 52, glass: 36 },
        analyzer: { x: 392, y: axisY, radius: 56, glass: 38 },
        screen: { x: 516, y: 102, w: 102, h: 104, pad: 8 },
      }
    : {
        p1: { x: 132, y: axisY, radius: 52, glass: 36 },
        p2: null,
        analyzer: { x: 340, y: axisY, radius: 68, glass: 46 },
        screen: { x: 492, y: 97, w: 118, h: 114, pad: 9 },
      };
}

function groovesPath(glassRadius: number) {
  const step = Math.max(9, Math.round(glassRadius / 4));
  const paths: string[] = [];
  for (let x = -glassRadius + step; x <= glassRadius - step; x += step) {
    if (Math.abs(x) < 2) continue;
    const edge = Math.sqrt(Math.max(0, glassRadius ** 2 - x ** 2));
    paths.push(`M ${x} ${(-edge).toFixed(1)} V ${edge.toFixed(1)}`);
  }
  return paths.join(" ");
}

function rimTicks(radius: number) {
  return Array.from({ length: 24 }, (_, index) => {
    const major = index % 3 === 0;
    return svg`<line
      class=${major ? "rim-tick major" : "rim-tick"}
      transform=${`rotate(${index * 15})`}
      x1="0" y1=${-radius + (major ? 10 : 6)} x2="0" y2=${-radius + 2.5}
    />`;
  });
}

function glass(glassRadius: number) {
  const span = Math.round(glassRadius * 0.85);
  return svg`<circle class="glass" r=${glassRadius} />
    <path d=${groovesPath(glassRadius)} class="glass-grooves" />
    <path d=${`M 0 ${-span} V ${span}`} class="transmission-axis" />`;
}

function arcPath(angle: number, radius: number) {
  const radians = (angle * Math.PI) / 180;
  return `M 0 ${-radius} A ${radius} ${radius} 0 0 1 ${(radius * Math.sin(radians)).toFixed(2)} ${(-radius * Math.cos(radians)).toFixed(2)}`;
}

export function pointerDirection(
  event: PointerEvent,
  center: { x: number; y: number },
) {
  const matrix = (
    event.currentTarget as SVGElement
  ).ownerSVGElement?.getScreenCTM();
  if (!matrix) return null;
  const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(
    matrix.inverse(),
  );
  const dx = point.x - center.x;
  const dy = point.y - center.y;
  if (Math.hypot(dx, dy) < 10) return null;
  return (Math.atan2(dx, -dy) * 180) / Math.PI;
}

function waveSegment(
  x1: number,
  x2: number,
  y: number,
  amplitude: number,
  polDegrees: number,
  phase: number,
  cls: string,
  maxHeight = 25,
) {
  if (amplitude <= 1e-4 || x2 - x1 < 8) return svg``;
  const rad = (polDegrees * Math.PI) / 180;
  // Isometric 2.5D projection so 0° oscillates vertically and 90° oscillates visibly in oblique depth
  const ux = 0.36 * Math.sin(rad);
  const uy = 0.26 * Math.sin(rad) - 0.92 * Math.cos(rad);
  const span = x2 - x1;
  const samples = Math.max(24, Math.round(span / 2.2));
  const waveNumber = (2 * Math.PI) / 38;
  const scale = maxHeight * amplitude;
  const points: string[] = [];
  const combs: string[] = [];
  const combStep = Math.max(3, Math.round(samples / Math.max(5, span / 11)));

  for (let i = 0; i <= samples; i++) {
    const z = x1 + (span * i) / samples;
    const envelope = Math.sin(Math.PI * (i / samples)) ** 0.22;
    const value = Math.sin(waveNumber * z - phase) * scale * envelope;
    const px = z + value * ux;
    const py = y + value * uy;
    points.push(`${px.toFixed(1)},${py.toFixed(1)}`);
    if (i > 0 && i < samples && i % combStep === 0 && Math.abs(value) > 1.8) {
      combs.push(`M ${z.toFixed(1)} ${y} L ${px.toFixed(1)} ${py.toFixed(1)}`);
    }
  }

  return svg`<g class=${`wave-group ${cls}`}>
    <path class="wave-comb" d=${combs.join(" ")} />
    <polyline class="wave-trace" points=${points.join(" ")} />
  </g>`;
}

function unpolarizedIcon(x: number, y: number) {
  return svg`<g class="unpolarized-icon" transform=${`translate(${x} ${y})`} aria-hidden="true">
    <circle r="13" class="source-ring" />
    ${[0, 45, 90, 135].map(
      (deg) =>
        svg`<line x1="0" y1="-9" x2="0" y2="9" transform=${`rotate(${deg})`} class="source-spoke" />`,
    )}
  </g>`;
}

export function opticalPath(
  state: SystemState,
  showWave: boolean,
  showGuides: boolean,
  wavePhase: number,
  input: RotationInput,
  t: Messages,
) {
  const geom = filterGeometry(state.middleEnabled);
  const { p1, p2, analyzer, screen } = geom;
  const { angle, middleAngle, middleEnabled, source } = state;

  const p1Scale = source === "unpolarized" ? Math.SQRT1_2 : 1;
  const postP1Amp = p1Scale;
  const postP2Amp = p1Scale * state.afterP2Amplitude;
  const postP3Amp = p1Scale * state.amplitude;

  const screenInnerX = screen.x + screen.pad;
  const screenInnerY = screen.y + screen.pad;
  const screenInnerW = screen.w - screen.pad * 2;
  const screenInnerH = screen.h - screen.pad * 2;
  const screenCx = screenInnerX + screenInnerW / 2;
  const screenCy = screenInnerY + screenInnerH / 2;

  const seg1Start = p1.x + p1.radius + 4;
  const seg1End = (p2 ? p2.x - p2.radius : analyzer.x - analyzer.radius) - 4;
  const seg2Start = p2 ? p2.x + p2.radius + 4 : 0;
  const seg2End = p2 ? analyzer.x - analyzer.radius - 4 : 0;
  const seg3Start = analyzer.x + analyzer.radius + 4;
  const seg3End = screen.x - 4;

  const sourceX = middleEnabled ? 42 : 52;
  const preStart = sourceX + 16;
  const preEnd = p1.x - p1.radius - 4;

  return svg`<svg class="optical-path" viewBox="24 34 632 278" role="img" aria-label=${t.setup}
    data-angle=${angle} data-intensity=${state.totalIntensity}>
    <defs>
      <radialGradient id="malus-spot-glow" cx="50%" cy="50%" r="54%">
        <stop offset="0%" stop-color="#f0f7ff" stop-opacity="1" />
        <stop offset="58%" stop-color="#cfe2ff" stop-opacity="0.92" />
        <stop offset="100%" stop-color="#7fb0ff" stop-opacity="0.28" />
      </radialGradient>
    </defs>

    <!-- Optical bench rail and mounts -->
    <line class="bench" x1="40" y1="242" x2="634" y2="242" />
    <path class="mount" d=${
      middleEnabled && p2
        ? `M ${p1.x - 11} ${p1.y + p1.radius - 2} h 22 v ${242 - (p1.y + p1.radius - 2)} h -22 Z
           M ${p2.x - 12} ${p2.y + p2.radius - 2} h 24 v ${242 - (p2.y + p2.radius - 2)} h -24 Z
           M ${analyzer.x - 12} ${analyzer.y + analyzer.radius - 2} h 24 v ${242 - (analyzer.y + analyzer.radius - 2)} h -24 Z
           M ${screenCx - 13} ${screen.y + screen.h - 1} h 26 v ${242 - (screen.y + screen.h - 1)} h -26 Z`
        : `M ${p1.x - 13} ${p1.y + p1.radius - 2} h 26 v ${242 - (p1.y + p1.radius - 2)} h -26 Z
           M ${analyzer.x - 13} ${analyzer.y + analyzer.radius - 2} h 26 v ${242 - (analyzer.y + analyzer.radius - 2)} h -26 Z
           M ${screenCx - 13} ${screen.y + screen.h - 1} h 26 v ${242 - (screen.y + screen.h - 1)} h -26 Z`
    } />
    <line class="optical-axis" x1=${sourceX} y1=${axisY} x2=${screen.x} y2=${axisY} />

    <!-- Optional unpolarized source indicator before P1 -->
    ${
      source === "unpolarized"
        ? svg`
          ${unpolarizedIcon(sourceX, axisY)}
          ${
            showWave
              ? svg`
                ${waveSegment(preStart, preEnd, axisY, 0.88, 0, wavePhase, "incident-unpol", 16)}
                ${waveSegment(preStart, preEnd, axisY, 0.88, 90, wavePhase + 1.2, "incident-unpol alt", 16)}
              `
              : svg`<path class="beam beam-muted" d=${`M ${preStart} ${axisY} H ${preEnd}`} />`
          }
          <text class="beam-label" x=${sourceX} y="190" text-anchor="middle">I<tspan dy="2.5" font-size="8.5">in</tspan></text>
        `
        : svg``
    }

    <!-- Beam & transverse E-field waves between stages -->
    ${
      showWave
        ? svg`
          ${waveSegment(seg1Start, seg1End, axisY, postP1Amp, 0, wavePhase, "stage-1", 24)}
          ${
            middleEnabled && p2
              ? waveSegment(
                  seg2Start,
                  seg2End,
                  axisY,
                  postP2Amp,
                  middleAngle,
                  wavePhase,
                  "stage-2",
                  24,
                )
              : svg``
          }
          ${waveSegment(seg3Start, seg3End, axisY, postP3Amp, angle, wavePhase, "stage-3", 24)}
        `
        : svg`
          <path class="beam" opacity=${Math.max(0.25, state.afterP1Intensity)} d=${`M ${seg1Start} ${axisY} H ${seg1End} M ${(seg1Start + seg1End) / 2 - 3} ${axisY - 5} L ${(seg1Start + seg1End) / 2 + 3} ${axisY} L ${(seg1Start + seg1End) / 2 - 3} ${axisY + 5}`} />
          ${
            middleEnabled && p2
              ? svg`<path class="beam beam-middle" opacity=${state.afterP1Intensity * state.afterP2Intensity} d=${`M ${seg2Start} ${axisY} H ${seg2End} M ${(seg2Start + seg2End) / 2 - 3} ${axisY - 5} L ${(seg2Start + seg2End) / 2 + 3} ${axisY} L ${(seg2Start + seg2End) / 2 - 3} ${axisY + 5}`} />`
              : svg``
          }
          <path class="beam" opacity=${state.totalIntensity} d=${`M ${seg3Start} ${axisY} H ${seg3End} M ${(seg3Start + seg3End) / 2 - 3} ${axisY - 5} L ${(seg3Start + seg3End) / 2 + 3} ${axisY} L ${(seg3Start + seg3End) / 2 - 3} ${axisY + 5}`} />
        `
    }

    <!-- Stage intensity labels above beams -->
    <text class="beam-label" x=${(seg1Start + seg1End) / 2} y=${middleEnabled ? 84 : 112} text-anchor="middle">
      ${source === "unpolarized" ? "I₀ = 50%" : "I₀"}
    </text>
    ${
      middleEnabled && p2
        ? svg`<text class="beam-label" x=${(seg2Start + seg2End) / 2} y="84" text-anchor="middle">I₁ = ${(100 * state.afterP1Intensity * state.afterP2Intensity).toFixed(0)}%</text>`
        : svg``
    }
    <text class="beam-label beam-out" x=${(seg3Start + seg3End) / 2} y=${middleEnabled ? 84 : 112} text-anchor="middle">
      I = ${(100 * state.totalIntensity).toFixed(1)}%
    </text>

    <!-- Polarizer P1 -->
    <g transform=${`translate(${p1.x} ${p1.y})`}>
      <circle class="ring" r=${p1.radius} />
      ${glass(p1.glass)}
    </g>

    <!-- Optional Middle Polarizer P2 -->
    ${
      middleEnabled && p2
        ? svg`<g class="middle-filter" transform=${`translate(${p2.x} ${p2.y})`}>
            <circle class="ring middle-ring" r=${p2.radius} />
            ${showGuides ? rimTicks(p2.radius) : svg``}
            <g data-middle-axis=${middleAngle} transform=${`rotate(${middleAngle})`}>
              ${glass(p2.glass)}
              <circle class="rim-grip middle-grip" cy=${-p2.radius + 6} r="5" />
            </g>
            ${
              showGuides
                ? svg`<line class="reference-axis" x1="0" y1=${-p2.radius + 10} x2="0" y2=${p2.radius - 10} />
                  ${middleAngle > 0 ? svg`<path class="angle-arc middle-arc" d=${arcPath(middleAngle, p2.glass - 8)} />` : svg``}`
                : svg``
            }
          </g>`
        : svg``
    }

    <!-- Analyzer P3 -->
    <g class="analyzer-filter" transform=${`translate(${analyzer.x} ${analyzer.y})`}>
      <circle class="ring analyzer-ring" r=${analyzer.radius} />
      ${showGuides ? rimTicks(analyzer.radius) : svg``}
      <g data-analyzer-axis=${angle} transform=${`rotate(${angle})`}>
        ${glass(analyzer.glass)}
        <circle class="rim-grip" cy=${-analyzer.radius + 7} r="5.5" />
      </g>
      ${
        showGuides
          ? svg`<line class="reference-axis" x1="0" y1=${-analyzer.radius + 12} x2="0" y2=${analyzer.radius - 12} />
            ${angle > 0 ? svg`<path class="angle-arc" d=${arcPath(angle, analyzer.glass - 9)} />` : svg``}`
          : svg``
      }
    </g>

    <!-- Receiving screen with luminous spot + sensor reticle -->
    <rect class="screen-frame" x=${screen.x} y=${screen.y} width=${screen.w} height=${screen.h} rx="5" />
    <rect class="screen-glass" x=${screenInnerX} y=${screenInnerY} width=${screenInnerW} height=${screenInnerH} rx="3" />
    <rect class="transmitted-spot" x=${screenInnerX} y=${screenInnerY} width=${screenInnerW} height=${screenInnerH} rx="3"
      fill="url(#malus-spot-glow)" opacity=${state.totalIntensity} />
    <g class="screen-reticle" aria-hidden="true">
      <circle cx=${screenCx} cy=${screenCy} r=${Math.round(screenInnerW * 0.34)} />
      <line x1=${screenCx - 7} y1=${screenCy} x2=${screenCx + 7} y2=${screenCy} />
      <line x1=${screenCx} y1=${screenCy - 7} x2=${screenCx} y2=${screenCy + 7} />
    </g>

    <!-- Station labels & live angle captions -->
    <text class="station-label" x=${p1.x} y="269" text-anchor="middle">${t.polarizer}</text>
    <text class="station-note" x=${p1.x} y="289" text-anchor="middle">${t.fixedAxis}</text>
    ${
      middleEnabled && p2
        ? svg`
          <text class="station-label" x=${p2.x} y="269" text-anchor="middle">${t.middlePolarizer}</text>
          <text class="station-note middle-note" x=${p2.x} y="289" text-anchor="middle">θ₂ = ${middleAngle}°</text>
        `
        : svg``
    }
    <text class="station-label" x=${analyzer.x} y="269" text-anchor="middle">${t.analyzer}</text>
    <text class="station-note analyzer-note" x=${analyzer.x} y="289" text-anchor="middle">θ = ${angle}°</text>
    <text class="station-label" x=${screenCx} y="269" text-anchor="middle">${t.screen}</text>
    <text class="station-note" x=${screenCx} y="289" text-anchor="middle">${(100 * state.totalIntensity).toFixed(1)}%</text>

    <!-- Interactive drag rings -->
    ${
      middleEnabled && p2
        ? svg`<circle class="middle-hit" cx=${p2.x} cy=${p2.y} r=${p2.radius + 8}
            @pointerdown=${(event: PointerEvent) => input.start(event, "middle")}
            @pointermove=${input.move}
            @pointerup=${input.end}
            @pointercancel=${input.end}
            @lostpointercapture=${input.end} />`
        : svg``
    }
    <circle class="analyzer-hit" cx=${analyzer.x} cy=${analyzer.y} r=${analyzer.radius + 8}
      @pointerdown=${(event: PointerEvent) => input.start(event, "analyzer")}
      @pointermove=${input.move}
      @pointerup=${input.end}
      @pointercancel=${input.end}
      @lostpointercapture=${input.end} />
  </svg>`;
}
