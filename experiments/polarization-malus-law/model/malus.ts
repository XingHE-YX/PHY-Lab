export const angleRange = { min: 0, max: 180, step: 1 } as const;
export const defaultAngle = 45;
export const defaultMiddleAngle = 45;
export const comparisonAngles = [0, 45, 90] as const;
export const quickAngles = [0, 30, 45, 60, 90] as const;
export const maxSamples = 12;

export type SourceType = "polarized" | "unpolarized";
export type Observation = "curve" | "vector";
export type Support = "formula" | "explore";

export interface ExplorePreset {
  id:
    "halfPower" | "extinction" | "threePolarizerParadox" | "unpolarizedCascade";
  source: SourceType;
  middleEnabled: boolean;
  middleAngle: number;
  angle: number;
  observation: Observation;
}

export const explorePresets: readonly ExplorePreset[] = [
  {
    id: "halfPower",
    source: "polarized",
    middleEnabled: false,
    middleAngle: 45,
    angle: 45,
    observation: "vector",
  },
  {
    id: "extinction",
    source: "polarized",
    middleEnabled: false,
    middleAngle: 45,
    angle: 90,
    observation: "curve",
  },
  {
    id: "threePolarizerParadox",
    source: "polarized",
    middleEnabled: true,
    middleAngle: 45,
    angle: 90,
    observation: "curve",
  },
  {
    id: "unpolarizedCascade",
    source: "unpolarized",
    middleEnabled: false,
    middleAngle: 45,
    angle: 45,
    observation: "vector",
  },
];

export function clampAngle(angle: number) {
  return Math.max(angleRange.min, Math.min(angleRange.max, angle));
}

export function angleValue(raw: unknown, fallback = defaultAngle) {
  return typeof raw === "number" && Number.isFinite(raw)
    ? Math.round(clampAngle(raw))
    : fallback;
}

function cosExact(degrees: number) {
  const normalized = ((degrees % 180) + 180) % 180;
  if (normalized === 90) return 0;
  const value = Math.cos((degrees * Math.PI) / 180);
  return Math.abs(value) < 1e-12 ? 0 : value;
}

export function transmission(angle: number) {
  const amplitude = Math.abs(cosExact(angle));
  return { amplitude, intensity: amplitude ** 2 };
}

export interface SystemState {
  source: SourceType;
  middleEnabled: boolean;
  middleAngle: number;
  angle: number;
  /** Intensity after P1 relative to the chosen reference (1 for polarized, 0.5 for unpolarized). */
  afterP1Intensity: number;
  /** Amplitude after P2 relative to E0 (1 when middle is disabled). */
  afterP2Amplitude: number;
  /** Intensity after P2 relative to I0 (1 when middle is disabled). */
  afterP2Intensity: number;
  /** Amplitude after analyzer relative to E0 (or E_in * sqrt(0.5) scaling handled via totalIntensity). */
  amplitude: number;
  /** Transmitted intensity relative to I0 (after P1). */
  intensity: number;
  /** Transmitted intensity relative to the active reference (I0 for polarized, I_in for unpolarized). */
  totalIntensity: number;
  /** Absorbed fraction relative to the active reference. */
  absorbed: number;
  /** Polarization angle of the wave entering the analyzer (0° or θ₂). */
  incomingAngle: number;
  /** Field amplitude entering the analyzer relative to E0. */
  incomingAmplitude: number;
  /** Relative angle between analyzer and incoming polarization axis (degrees). */
  relativeAngle: number;
  /** Signed projected component along analyzer axis (relative to E0). */
  parallelComponent: number;
  /** Signed blocked component perpendicular to analyzer axis (relative to E0). */
  perpendicularComponent: number;
}

export function evaluateSystem(
  angle: number,
  source: SourceType = "polarized",
  middleEnabled = false,
  middleAngle = defaultMiddleAngle,
): SystemState {
  const afterP1Intensity = source === "unpolarized" ? 0.5 : 1;
  const stage2 = middleEnabled
    ? transmission(middleAngle)
    : { amplitude: 1, intensity: 1 };
  const incomingAngle = middleEnabled ? middleAngle : 0;
  const incomingAmplitude = stage2.amplitude;
  const relativeAngle = angle - incomingAngle;
  const cosRel = cosExact(relativeAngle);
  const sinRel = Math.sin((relativeAngle * Math.PI) / 180);
  const amp3 = Math.abs(cosRel);
  const amplitude = incomingAmplitude * amp3;
  const intensity = amplitude ** 2;
  const totalIntensity = afterP1Intensity * intensity;
  return {
    source,
    middleEnabled,
    middleAngle,
    angle,
    afterP1Intensity,
    afterP2Amplitude: stage2.amplitude,
    afterP2Intensity: stage2.intensity,
    amplitude,
    intensity,
    totalIntensity,
    absorbed: Math.max(0, 1 - totalIntensity),
    incomingAngle,
    incomingAmplitude,
    relativeAngle,
    parallelComponent: incomingAmplitude * cosRel,
    perpendicularComponent: incomingAmplitude * sinRel,
  };
}

export function rotationDelta(previous: number, next: number) {
  // Pointer angles from atan2 are in [-180°, 180°].
  const difference = next - previous;
  return ((difference + 540) % 360) - 180;
}

export interface Snapshot {
  angle: number;
  source: SourceType;
  middleEnabled: boolean;
  middleAngle: number;
  showWave: boolean;
  showGuides: boolean;
  observation: Observation;
  support: Support;
  samples: number[];
}

export function normalizeSnapshot(raw: unknown): Snapshot {
  const record =
    raw && typeof raw === "object" ? (raw as Record<string, unknown>) : {};
  const rawSamples = Array.isArray(record.samples) ? record.samples : [];
  const samples: number[] = [];
  for (const item of rawSamples) {
    if (typeof item === "number" && Number.isFinite(item)) {
      const rounded = Math.round(clampAngle(item));
      if (!samples.includes(rounded)) samples.push(rounded);
      if (samples.length >= maxSamples) break;
    }
  }
  return {
    angle: angleValue(record.angle, defaultAngle),
    source: record.source === "unpolarized" ? "unpolarized" : "polarized",
    middleEnabled: record.middleEnabled === true,
    middleAngle: angleValue(record.middleAngle, defaultMiddleAngle),
    showWave: record.showWave !== false,
    showGuides: record.showGuides !== false,
    observation: record.observation === "vector" ? "vector" : "curve",
    support: record.support === "explore" ? "explore" : "formula",
    samples,
  };
}
