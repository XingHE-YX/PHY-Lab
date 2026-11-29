export const planck = 4.135667696e-3; // eV per THz
export const threshold = 550;
export const workFunction = planck * threshold;
const calibrationFrequency = 800;
const calibrationCurrent = 12; // μA at 100% irradiance and 800 THz

export const limits = {
  frequency: { min: 420, max: 1100, step: 1, digits: 0, unit: "THz" },
  intensity: { min: 0, max: 100, step: 1, digits: 0, unit: "%" },
  reverse: { min: 0, max: 2.4, step: 0.001, digits: 3, unit: "V" },
} as const;

export type Parameter = keyof typeof limits;
export type Settings = Record<Parameter, number>;
export type Light = Pick<Settings, "frequency" | "intensity">;
export const defaults: Settings = {
  frequency: 800,
  intensity: 50,
  reverse: 0.4,
};
const defaultReference: Light = { frequency: 800, intensity: 25 };
export const currentLimit = 18;

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));

export function parameterValue(
  key: Parameter,
  raw: unknown,
  fallback = defaults[key],
) {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return fallback;
  const { min, max, step, digits } = limits[key];
  return Number(
    (min + step * Math.round((clamp(raw, min, max) - min) / step)).toFixed(
      digits,
    ),
  );
}

export function maxEnergy(frequency: number) {
  return frequency < threshold ? null : planck * (frequency - threshold);
}

export function response({ frequency, intensity }: Light) {
  const energy = maxEnergy(frequency);
  const zeroBias =
    frequency > threshold
      ? calibrationCurrent *
        (intensity / 100) *
        (calibrationFrequency / frequency)
      : 0;
  return { energy, stop: energy, zeroBias };
}
export type Response = ReturnType<typeof response>;

export function collectedFraction(stop: number | null, reverse: number) {
  return stop !== null && stop > 0 ? Math.max(0, 1 - reverse / stop) : 0;
}

export function currentAt(light: Response, reverse: number) {
  return light.zeroBias * collectedFraction(light.stop, reverse);
}

export function retardingSetting(stop: number) {
  // Round up so the finite-resolution voltage setting actually stops the current.
  return parameterValue(
    "reverse",
    Math.ceil(stop / limits.reverse.step) * limits.reverse.step,
  );
}

export function observe(settings: Settings) {
  const light = response(settings);
  const current = currentAt(light, settings.reverse);
  const status =
    settings.intensity === 0
      ? "dark"
      : light.energy === null
        ? "below"
        : light.energy === 0
          ? "threshold"
          : current === 0
            ? "stopped"
            : "collected";
  return {
    ...light,
    status,
    current,
    photon: planck * settings.frequency,
    wavelength: 299792.458 / settings.frequency,
  } as const;
}
export type Observation = ReturnType<typeof observe>;

export interface Track {
  reachesCollector: boolean;
  distance: number;
}

export function tracks(light: Response, reverse: number): Track[] {
  if (light.zeroBias === 0 || light.stop === null) return [];
  const total = 11;
  const fraction = collectedFraction(light.stop, reverse);
  const arrivals =
    fraction === 1
      ? total
      : fraction === 0
        ? 0
        : clamp(Math.round(total * fraction), 1, total - 1);
  const returns = total - arrivals;
  const barrier = Math.min(light.stop, reverse);
  return [
    ...Array.from({ length: returns }, (_, i) => ({
      reachesCollector: false,
      distance: (barrier / reverse) * ((i + 0.5) / returns),
    })),
    ...Array.from({ length: arrivals }, () => ({
      reachesCollector: true,
      distance: 1,
    })),
  ];
}

export type View = "current" | "energy";
export interface Snapshot {
  settings: Settings;
  reference: Light;
  view: View;
}

function record(raw: unknown): Record<string, unknown> {
  return raw !== null && typeof raw === "object"
    ? (raw as Record<string, unknown>)
    : {};
}

export function normalizeSnapshot(raw: unknown): Snapshot {
  const saved = record(raw);
  const settings = record(saved.settings);
  const reference = record(saved.reference);
  return {
    settings: {
      frequency: parameterValue("frequency", settings.frequency),
      intensity: parameterValue("intensity", settings.intensity),
      reverse: parameterValue("reverse", settings.reverse),
    },
    reference: {
      frequency: parameterValue(
        "frequency",
        reference.frequency,
        defaultReference.frequency,
      ),
      intensity: parameterValue(
        "intensity",
        reference.intensity,
        defaultReference.intensity,
      ),
    },
    view: saved.view === "energy" ? "energy" : "current",
  };
}
