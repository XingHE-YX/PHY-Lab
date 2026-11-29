export const gasConstant = 8.314462618;
export const gamma = 5 / 3;
const initialVolume = 10;

export type CycleType = "carnot" | "otto" | "stirling";
export type GasType = "monatomic" | "diatomic";
export type ObservationView = "pv" | "ts" | "energy";
export type SupportTab = "formula" | "explore";

export function gammaFor(gas: GasType) {
  return gas === "diatomic" ? 7 / 5 : 5 / 3;
}

export const limits = {
  hot: { min: 450, max: 700, step: 25, unit: "K", digits: 0 },
  cold: { min: 275, max: 400, step: 25, unit: "K", digits: 0 },
  ratio: { min: 1.5, max: 3, step: 0.1, unit: "×", digits: 1 },
} as const;
export type Parameter = keyof typeof limits;
export type Settings = Record<Parameter, number>;
export const defaults: Settings = { hot: 600, cold: 300, ratio: 2 };

export const clamp = (value: number, min: number, max: number) =>
  Math.max(min, Math.min(max, value));
export const cycleEnd = 4;
export const stageSeconds = 3.5;

export interface ExplorePreset {
  id: "highTemp" | "wideExpansion" | "tsRectangle" | "ottoCompare";
  cycleType: CycleType;
  gasType: GasType;
  settings: Settings;
  progress: number;
  view: ObservationView;
}

export const explorePresets: readonly ExplorePreset[] = [
  {
    id: "highTemp",
    cycleType: "carnot",
    gasType: "monatomic",
    settings: { hot: 700, cold: 300, ratio: 2 },
    progress: cycleEnd,
    view: "pv",
  },
  {
    id: "wideExpansion",
    cycleType: "carnot",
    gasType: "monatomic",
    settings: { hot: 600, cold: 300, ratio: 3 },
    progress: cycleEnd,
    view: "pv",
  },
  {
    id: "tsRectangle",
    cycleType: "carnot",
    gasType: "monatomic",
    settings: { hot: 600, cold: 300, ratio: 2 },
    progress: cycleEnd,
    view: "ts",
  },
  {
    id: "ottoCompare",
    cycleType: "otto",
    gasType: "diatomic",
    settings: { hot: 650, cold: 300, ratio: 2.4 },
    progress: cycleEnd,
    view: "energy",
  },
];

export function parameterValue(key: Parameter, raw: unknown) {
  if (typeof raw !== "number" || !Number.isFinite(raw)) return defaults[key];
  const { min, max, step, digits } = limits[key];
  return Number(
    (min + step * Math.round((clamp(raw, min, max) - min) / step)).toFixed(
      digits,
    ),
  );
}

export interface State {
  volume: number;
  pressure: number;
  temperature: number;
  /** Entropy relative to state A (J/K). */
  entropy: number;
}
export type Contact = "hot" | "cold" | "insulated";
export type ProcessKind = "isothermal" | "adiabatic" | "isochoric";

export interface Process {
  start: State;
  end: State;
  contact: Contact;
  kind: ProcessKind;
  expanding: boolean;
  gamma: number;
}

function makeState(
  volume: number,
  temperature: number,
  refVolume: number,
  refTemperature: number,
  heatCapacity: number,
): State {
  const entropy =
    heatCapacity * Math.log(temperature / refTemperature) +
    gasConstant * Math.log(volume / refVolume);
  return {
    volume,
    temperature,
    pressure: (gasConstant * temperature) / volume,
    entropy: Math.abs(entropy) < 1e-12 ? 0 : entropy,
  };
}

export function along(process: Process, fraction: number) {
  const { start, end, kind, gamma: g } = process;
  const cv = gasConstant / (g - 1);
  let volume = start.volume;
  let temperature = start.temperature;

  if (kind === "isochoric") {
    volume = start.volume;
    temperature =
      start.temperature + (end.temperature - start.temperature) * fraction;
  } else {
    volume = start.volume + (end.volume - start.volume) * fraction;
    temperature =
      kind === "adiabatic"
        ? start.temperature * (start.volume / volume) ** (g - 1)
        : start.temperature;
  }

  const deltaS =
    kind === "adiabatic"
      ? 0
      : cv * Math.log(temperature / start.temperature) +
        gasConstant * Math.log(volume / start.volume);

  const point: State =
    fraction === 0
      ? start
      : fraction === 1
        ? end
        : {
            volume,
            temperature,
            pressure: (gasConstant * temperature) / volume,
            entropy: start.entropy + deltaS,
          };

  const deltaU = cv * (point.temperature - start.temperature);
  let work = 0;
  let heat = 0;

  if (kind === "isothermal") {
    work =
      gasConstant * start.temperature * Math.log(point.volume / start.volume);
    heat = work;
  } else if (kind === "adiabatic") {
    work = -deltaU;
    heat = 0;
  } else {
    work = 0;
    heat = deltaU;
  }

  return {
    point,
    deltaU,
    work,
    heat,
    deltaS: Math.abs(deltaS) < 1e-12 ? 0 : deltaS,
  };
}

export function makeCycle(
  settings: Settings,
  cycleType: CycleType = "carnot",
  gasType: GasType = "monatomic",
) {
  const g = gammaFor(gasType);
  const cv = gasConstant / (g - 1);

  let points: State[];
  let contacts: Contact[];
  let kinds: ProcessKind[];
  let effectiveRatio = settings.ratio;

  if (cycleType === "otto") {
    const maxSafeRatio =
      (0.92 * (settings.hot / settings.cold)) ** (1 / (g - 1));
    effectiveRatio = Math.max(1.05, Math.min(settings.ratio, maxSafeRatio));
    const vMin = initialVolume;
    const vMax = initialVolume * effectiveRatio;
    const tAfterCompression = settings.cold * effectiveRatio ** (g - 1);
    const tAfterExpansion = settings.hot * effectiveRatio ** (1 - g);
    const a = makeState(vMin, tAfterCompression, vMin, tAfterCompression, cv);
    const b = makeState(vMin, settings.hot, a.volume, a.temperature, cv);
    const c = makeState(vMax, tAfterExpansion, a.volume, a.temperature, cv);
    const d = makeState(vMax, settings.cold, a.volume, a.temperature, cv);
    points = [a, b, c, d];
    contacts = ["hot", "insulated", "cold", "insulated"];
    kinds = ["isochoric", "adiabatic", "isochoric", "adiabatic"];
  } else if (cycleType === "stirling") {
    const vMin = initialVolume;
    const vMax = initialVolume * settings.ratio;
    const a = makeState(vMin, settings.hot, vMin, settings.hot, cv);
    const b = makeState(vMax, settings.hot, a.volume, a.temperature, cv);
    const c = makeState(vMax, settings.cold, a.volume, a.temperature, cv);
    const d = makeState(vMin, settings.cold, a.volume, a.temperature, cv);
    points = [a, b, c, d];
    contacts = ["hot", "cold", "cold", "hot"];
    kinds = ["isothermal", "isochoric", "isothermal", "isochoric"];
  } else {
    const adiabaticRatio = (settings.hot / settings.cold) ** (1 / (g - 1));
    const a = makeState(
      initialVolume,
      settings.hot,
      initialVolume,
      settings.hot,
      cv,
    );
    const b = makeState(
      initialVolume * settings.ratio,
      settings.hot,
      a.volume,
      a.temperature,
      cv,
    );
    const c = makeState(
      b.volume * adiabaticRatio,
      settings.cold,
      a.volume,
      a.temperature,
      cv,
    );
    const d = makeState(
      a.volume * adiabaticRatio,
      settings.cold,
      a.volume,
      a.temperature,
      cv,
    );
    points = [a, b, c, d];
    contacts = ["hot", "insulated", "cold", "insulated"];
    kinds = ["isothermal", "adiabatic", "isothermal", "adiabatic"];
  }

  const stages = points.map((start, index): Process => {
    const end = points[(index + 1) % cycleEnd];
    return {
      start,
      end,
      contact: contacts[index],
      kind: kinds[index],
      expanding: end.volume > start.volume,
      gamma: g,
    };
  });

  const stageSummaries = stages.map((process) => along(process, 1));
  const totals = [{ work: 0, heatIn: 0, heatOut: 0 }];
  for (const summary of stageSummaries) {
    const previous = totals[totals.length - 1];
    totals.push({
      work: previous.work + summary.work,
      heatIn: previous.heatIn + Math.max(0, summary.heat),
      heatOut: previous.heatOut + Math.max(0, -summary.heat),
    });
  }

  const volumes = points.map((p) => p.volume);
  const pressures = points.map((p) => p.pressure);
  const entropies = points.map((p) => p.entropy);
  const temperatures = points.map((p) => p.temperature);
  const full = totals[totals.length - 1];

  return {
    cycleType,
    gasType,
    gamma: g,
    effectiveRatio,
    points,
    stages,
    stageSummaries,
    totals,
    maxVolume: Math.max(...volumes),
    maxPressure: Math.max(...pressures),
    minEntropy: Math.min(...entropies),
    maxEntropy: Math.max(...entropies),
    minTemperature: Math.min(...temperatures),
    maxTemperature: Math.max(...temperatures),
    carnotLimit: 1 - settings.cold / settings.hot,
    fullEfficiency: full.heatIn > 0 ? full.work / full.heatIn : 0,
  };
}

export type Cycle = ReturnType<typeof makeCycle>;

export function observe(cycle: Cycle, progress: number) {
  const stage = Math.min(Math.floor(progress), cycleEnd - 1);
  const fraction = progress - stage;
  const process = cycle.stages[stage];
  const local = along(process, fraction);
  const previous = cycle.totals[stage];
  const complete = progress === cycleEnd;
  const work = previous.work + local.work;
  const heatIn = previous.heatIn + Math.max(0, local.heat);
  const heatOut = previous.heatOut + Math.max(0, -local.heat);
  return {
    ...local,
    stage,
    fraction,
    process,
    complete,
    heatIn,
    heatOut,
    totalWork: work,
    efficiency: complete && heatIn > 0 ? work / heatIn : null,
  };
}
export type Observation = ReturnType<typeof observe>;

export interface Snapshot {
  settings: Settings;
  progress: number;
  slow: boolean;
  cycleType: CycleType;
  gasType: GasType;
  showMolecules: boolean;
  showIsotherms: boolean;
  showFlows: boolean;
  view: ObservationView;
  support: SupportTab;
}

function record(raw: unknown): Record<string, unknown> {
  return raw !== null && typeof raw === "object"
    ? (raw as Record<string, unknown>)
    : {};
}

export function normalizeSnapshot(raw: unknown): Snapshot {
  const data = record(raw);
  const settings = record(data.settings);
  const cycleType: CycleType =
    data.cycleType === "otto" || data.cycleType === "stirling"
      ? data.cycleType
      : "carnot";
  const gasType: GasType =
    data.gasType === "diatomic" ? "diatomic" : "monatomic";
  const view: ObservationView =
    data.view === "ts" || data.view === "energy" ? data.view : "pv";
  return {
    settings: {
      hot: parameterValue("hot", settings.hot),
      cold: parameterValue("cold", settings.cold),
      ratio: parameterValue("ratio", settings.ratio),
    },
    progress:
      typeof data.progress === "number" && Number.isFinite(data.progress)
        ? clamp(data.progress, 0, cycleEnd)
        : 0,
    slow: data.slow === true,
    cycleType,
    gasType,
    showMolecules: data.showMolecules !== false,
    showIsotherms: data.showIsotherms !== false,
    showFlows: data.showFlows !== false,
    view,
    support: data.support === "explore" ? "explore" : "formula",
  };
}
