export const planck = 4.135667696e-3; // eV per THz
export const threshold = 550;
export const workFunction = planck * threshold;
const calibrationFrequency = 800;
const calibrationCurrent = 12; // μA at 100% irradiance and 800 THz

export type MetalId = "cesium" | "sodium" | "calcium" | "zinc";

export interface MetalSpec {
  id: MetalId;
  symbol: string;
  cutoff: number; // THz
  workFunction: number; // eV
}

export const metals: Record<MetalId, MetalSpec> = {
  cesium: {
    id: "cesium",
    symbol: "Cs",
    cutoff: 520,
    workFunction: planck * 520,
  },
  sodium: {
    id: "sodium",
    symbol: "Na",
    cutoff: threshold,
    workFunction,
  },
  calcium: {
    id: "calcium",
    symbol: "Ca",
    cutoff: 694,
    workFunction: planck * 694,
  },
  zinc: {
    id: "zinc",
    symbol: "Zn",
    cutoff: 880,
    workFunction: planck * 880,
  },
};

export const metalList: readonly MetalSpec[] = [
  metals.cesium,
  metals.sodium,
  metals.calcium,
  metals.zinc,
];

export const defaultMetal: MetalId = "sodium";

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
export const maxSamples = 10;

export type View = "current" | "energy" | "well";
export type SupportTab = "formula" | "explore";

export interface ExplorePreset {
  id: "belowCutoff" | "doubleIntensity" | "compareZinc" | "stoppingWell";
  metal: MetalId;
  settings: Settings;
  reference: Light;
  view: View;
}

export const explorePresets: readonly ExplorePreset[] = [
  {
    id: "belowCutoff",
    metal: "sodium",
    settings: { frequency: 500, intensity: 100, reverse: 0 },
    reference: { frequency: 800, intensity: 50 },
    view: "energy",
  },
  {
    id: "doubleIntensity",
    metal: "sodium",
    settings: { frequency: 800, intensity: 100, reverse: 0.4 },
    reference: { frequency: 800, intensity: 50 },
    view: "current",
  },
  {
    id: "compareZinc",
    metal: "zinc",
    settings: { frequency: 1000, intensity: 80, reverse: 0.2 },
    reference: { frequency: 800, intensity: 50 },
    view: "energy",
  },
  {
    id: "stoppingWell",
    metal: "sodium",
    settings: {
      frequency: 800,
      intensity: 60,
      reverse: Number((Math.ceil((planck * 250) / 0.001) * 0.001).toFixed(3)),
    },
    reference: defaultReference,
    view: "well",
  },
];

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

export function maxEnergy(frequency: number, cutoff = threshold) {
  return frequency < cutoff ? null : planck * (frequency - cutoff);
}

export function response({ frequency, intensity }: Light, cutoff = threshold) {
  const energy = maxEnergy(frequency, cutoff);
  const zeroBias =
    frequency > cutoff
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

export function observe(settings: Settings, metalId: MetalId = defaultMetal) {
  const metal = metals[metalId];
  const light = response(settings, metal.cutoff);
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
    metal,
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

export function fitSlope(
  samples: readonly { frequency: number; energy: number }[],
) {
  if (samples.length < 2) return null;
  const n = samples.length;
  const meanX = samples.reduce((s, p) => s + p.frequency, 0) / n;
  const meanY = samples.reduce((s, p) => s + p.energy, 0) / n;
  let num = 0;
  let den = 0;
  for (const p of samples) {
    const dx = p.frequency - meanX;
    num += dx * (p.energy - meanY);
    den += dx * dx;
  }
  return den > 1e-9 ? num / den : null;
}

export interface Snapshot {
  metal: MetalId;
  settings: Settings;
  reference: Light;
  view: View;
  support: SupportTab;
  showParticles: boolean;
  showTracks: boolean;
  samples: number[];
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
  const metal: MetalId =
    saved.metal === "cesium" ||
    saved.metal === "calcium" ||
    saved.metal === "zinc"
      ? saved.metal
      : defaultMetal;
  const view: View =
    saved.view === "energy" || saved.view === "well" ? saved.view : "current";
  const rawSamples = Array.isArray(saved.samples) ? saved.samples : [];
  const samples: number[] = [];
  for (const item of rawSamples) {
    if (typeof item === "number" && Number.isFinite(item)) {
      const f = parameterValue("frequency", item);
      if (!samples.includes(f)) samples.push(f);
      if (samples.length >= maxSamples) break;
    }
  }
  return {
    metal,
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
    view,
    support: saved.support === "explore" ? "explore" : "formula",
    showParticles: saved.showParticles !== false,
    showTracks: saved.showTracks !== false,
    samples,
  };
}
