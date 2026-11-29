import { expect, test } from "bun:test";
import {
  along,
  defaults,
  gamma,
  gasConstant,
  limits,
  makeCycle,
  normalizeSnapshot,
  observe,
} from "../model/carnot";

test("the four branches close at A and preserve the applicable ideal-gas invariant", () => {
  const cycle = makeCycle(defaults);
  const start = observe(cycle, 0);
  const end = observe(cycle, 4);
  expect(end.point).toEqual(start.point);

  for (const [index, process] of cycle.stages.entries()) {
    expect(process.end).toEqual(cycle.stages[(index + 1) % 4].start);
    for (let sample = 0; sample <= 16; sample++) {
      const { point, heat, work, deltaU } = along(process, sample / 16);
      expect(point.pressure * point.volume).toBeCloseTo(
        gasConstant * point.temperature,
        9,
      );
      expect(heat - work).toBeCloseTo(deltaU, 10);
      if (process.contact === "insulated") {
        expect(heat).toBe(0);
        expect(point.pressure * point.volume ** gamma).toBeCloseTo(
          process.start.pressure * process.start.volume ** gamma,
          7,
        );
      } else {
        expect(point.temperature).toBe(process.start.temperature);
        expect(heat).toBe(work);
      }
      if (sample > 0) expect(Math.sign(work)).toBe(process.expanding ? 1 : -1);
    }
  }
  expect(observe(cycle, 0.5).heat).toBeGreaterThan(0);
  expect(observe(cycle, 1.5).deltaU).toBeLessThan(0);
  expect(observe(cycle, 2.5).heat).toBeLessThan(0);
  expect(observe(cycle, 3.5).deltaU).toBeGreaterThan(0);
});

test("signed integral of the P–V loop agrees with cycle net work and heat balance", () => {
  const cycle = makeCycle(defaults);
  const final = observe(cycle, 4);
  let integral = 0;
  for (const stage of cycle.stages) {
    let previous = stage.start;
    for (let i = 1; i <= 1600; i++) {
      const next = along(stage, i / 1600).point;
      integral +=
        ((previous.pressure + next.pressure) / 2) *
        (next.volume - previous.volume);
      previous = next;
    }
  }
  expect(final.heatIn).toBeCloseTo(gasConstant * 600 * Math.log(2), 9);
  expect(final.heatOut).toBeCloseTo(gasConstant * 300 * Math.log(2), 9);
  expect(final.totalWork).toBeCloseTo(final.heatIn - final.heatOut, 9);
  expect(integral).toBeCloseTo(final.totalWork, 2);
  expect(final.efficiency).toBeCloseTo(0.5, 12);
  expect(observe(cycle, 3.999).efficiency).toBeNull();
});

test("otto and stirling cycles satisfy the first law, close in entropy, and never exceed Carnot efficiency", () => {
  for (const cycleType of ["otto", "stirling"] as const) {
    for (const gasType of ["monatomic", "diatomic"] as const) {
      const cycle = makeCycle(defaults, cycleType, gasType);
      const end = observe(cycle, 4);
      expect(end.point.volume).toBeCloseTo(cycle.points[0].volume, 9);
      expect(end.point.temperature).toBeCloseTo(cycle.points[0].temperature, 9);
      expect(end.point.entropy).toBeCloseTo(0, 9);
      expect(end.totalWork).toBeCloseTo(end.heatIn - end.heatOut, 8);
      expect(end.totalWork).toBeGreaterThan(0);
      expect(end.efficiency!).toBeLessThan(cycle.carnotLimit);
    }
  }
  const ottoMono = makeCycle(defaults, "otto", "monatomic");
  expect(ottoMono.fullEfficiency).toBeCloseTo(1 - 2 ** (1 - 5 / 3), 10);
});

test("all parameter extremes stay finite and efficiency depends only on reservoir temperatures", () => {
  for (const hot of [limits.hot.min, limits.hot.max]) {
    for (const cold of [limits.cold.min, limits.cold.max]) {
      const works = [];
      for (const ratio of [limits.ratio.min, limits.ratio.max]) {
        const cycle = makeCycle({ hot, cold, ratio });
        const { efficiency, totalWork } = observe(cycle, 4);
        expect(efficiency).toBeCloseTo(1 - cold / hot, 12);
        expect(totalWork).toBeGreaterThan(0);
        works.push(totalWork);
        for (let step = 0; step <= 32; step++) {
          const { point } = observe(cycle, step / 8);
          expect(point.volume).toBeGreaterThan(0);
          expect(point.pressure).toBeGreaterThan(0);
          expect(point.temperature).toBeGreaterThanOrEqual(cold - 1e-10);
          expect(point.temperature).toBeLessThanOrEqual(hot + 1e-10);
        }
      }
      expect(works[1]).toBeGreaterThan(works[0]);
    }
  }
});

test("malformed snapshots recover bounded inputs and valid observations round trip", () => {
  const initial = {
    settings: defaults,
    progress: 0,
    slow: false,
    cycleType: "carnot" as const,
    gasType: "monatomic" as const,
    showMolecules: true,
    showIsotherms: true,
    showFlows: true,
    view: "pv" as const,
    support: "formula" as const,
  };
  expect(normalizeSnapshot(null)).toEqual(initial);
  expect(
    normalizeSnapshot({
      settings: { hot: "bad", cold: 9, ratio: 2.42 },
      progress: Infinity,
      slow: 1,
      cycleType: "invalid",
      gasType: "noble",
      view: "unknown",
    }),
  ).toEqual({
    ...initial,
    settings: { hot: 600, cold: 275, ratio: 2.4 },
  });
  const saved = normalizeSnapshot({
    settings: { hot: 700, cold: 400, ratio: 3 },
    progress: 2.314,
    slow: true,
    cycleType: "otto",
    gasType: "diatomic",
    showMolecules: false,
    showIsotherms: false,
    showFlows: false,
    view: "ts",
    support: "explore",
  });
  expect(normalizeSnapshot(JSON.parse(JSON.stringify(saved)))).toEqual(saved);
  expect(normalizeSnapshot({ progress: 6 }).progress).toBe(4);
});
