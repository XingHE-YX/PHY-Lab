export const angleRange = { min: 0, max: 180, step: 1 } as const;
export const defaultAngle = 45;
export const comparisonAngles = [0, 45, 90] as const;

export function clampAngle(angle: number) {
  return Math.max(angleRange.min, Math.min(angleRange.max, angle));
}

export function angleValue(raw: unknown) {
  return typeof raw === "number" && Number.isFinite(raw)
    ? Math.round(clampAngle(raw))
    : defaultAngle;
}

export function transmission(angle: number) {
  const amplitude =
    angle === 90 ? 0 : Math.abs(Math.cos((angle * Math.PI) / 180));
  return { amplitude, intensity: amplitude ** 2 };
}

export function rotationDelta(previous: number, next: number) {
  // Pointer angles from atan2 are in [-180°, 180°].
  const difference = next - previous;
  return ((difference + 540) % 360) - 180;
}

export interface Snapshot {
  angle: number;
}

export function normalizeSnapshot(raw: unknown): Snapshot {
  return {
    angle: angleValue(
      raw && typeof raw === "object" && "angle" in raw ? raw.angle : undefined,
    ),
  };
}
