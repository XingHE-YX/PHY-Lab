export const gasConstant = 8.314462618;
export const gamma = 5 / 3;
const heatCapacity = gasConstant / (gamma - 1);
const initialVolume = 10;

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
}
export type Contact = "hot" | "cold" | "insulated";
export interface Process {
  start: State;
  end: State;
  contact: Contact;
  expanding: boolean;
}

function state(volume: number, temperature: number): State {
  return {
    volume,
    temperature,
    pressure: (gasConstant * temperature) / volume,
  };
}

export function along(process: Process, fraction: number) {
  const { start, end, contact } = process;
  const volume = start.volume + (end.volume - start.volume) * fraction;
  const insulated = contact === "insulated";
  const temperature = insulated
    ? start.temperature * (start.volume / volume) ** (gamma - 1)
    : start.temperature;
  const point =
    fraction === 0 ? start : fraction === 1 ? end : state(volume, temperature);
  const deltaU = heatCapacity * (point.temperature - start.temperature);
  const work = insulated
    ? -deltaU
    : gasConstant * start.temperature * Math.log(point.volume / start.volume);
  return { point, deltaU, work, heat: insulated ? 0 : work };
}

export function makeCycle(settings: Settings) {
  const adiabaticRatio = (settings.hot / settings.cold) ** (1 / (gamma - 1));
  const a = state(initialVolume, settings.hot);
  const b = state(initialVolume * settings.ratio, settings.hot);
  const c = state(b.volume * adiabaticRatio, settings.cold);
  const d = state(a.volume * adiabaticRatio, settings.cold);
  const points = [a, b, c, d];
  const contacts: Contact[] = ["hot", "insulated", "cold", "insulated"];
  const stages = points.map((start, index): Process => {
    const end = points[(index + 1) % cycleEnd];
    return {
      start,
      end,
      contact: contacts[index],
      expanding: end.volume > start.volume,
    };
  });
  const totals = [{ work: 0, heatIn: 0, heatOut: 0 }];
  for (const process of stages) {
    const previous = totals[totals.length - 1];
    const { work, heat } = along(process, 1);
    totals.push({
      work: previous.work + work,
      heatIn: previous.heatIn + Math.max(0, heat),
      heatOut: previous.heatOut + Math.max(0, -heat),
    });
  }
  return {
    points,
    stages,
    totals,
    maxVolume: c.volume,
    maxPressure: a.pressure,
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
    efficiency: complete ? work / heatIn : null,
  };
}
export type Observation = ReturnType<typeof observe>;

export interface Snapshot {
  settings: Settings;
  progress: number;
  slow: boolean;
}

function record(raw: unknown): Record<string, unknown> {
  return raw !== null && typeof raw === "object"
    ? (raw as Record<string, unknown>)
    : {};
}

export function normalizeSnapshot(raw: unknown): Snapshot {
  const data = record(raw);
  const settings = record(data.settings);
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
  };
}
