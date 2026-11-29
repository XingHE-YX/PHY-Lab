import { expect, test } from "bun:test";
import {
  currentAt,
  currentLimit,
  defaults,
  fitSlope,
  limits,
  maxEnergy,
  metals,
  normalizeSnapshot,
  observe,
  planck,
  response,
  retardingSetting,
  threshold,
  tracks,
  workFunction,
} from "../model/photoelectric";

test("Einstein's equation puts the threshold at zero excess energy", () => {
  expect(planck * threshold).toBe(workFunction);
  expect(maxEnergy(threshold - 1)).toBeNull();
  expect(maxEnergy(threshold)).toBe(0);
  expect(maxEnergy(threshold + 100)).toBeCloseTo(100 * planck, 13);
  for (const frequency of [limits.frequency.min, threshold - 1, threshold]) {
    const settings = { frequency, intensity: 100, reverse: 0 };
    const light = observe(settings);
    expect(light.current).toBe(0);
    expect(tracks(light, 0)).toEqual([]);
  }
});

test("irradiance scales current and frequency sets the stopping voltage", () => {
  const low = observe({ ...defaults, intensity: 25 });
  const high = observe(defaults);
  const higherFrequency = observe({ ...defaults, frequency: 1000 });
  expect(high.current).toBeCloseTo(2 * low.current, 13);
  expect(high.energy).toBe(low.energy);
  expect(high.stop).toBe(low.stop);
  expect(higherFrequency.stop!).toBeGreaterThan(high.stop!);
  expect(higherFrequency.energy! - high.energy!).toBeCloseTo(planck * 200, 13);
  expect(higherFrequency.zeroBias / high.zeroBias).toBeCloseTo(800 / 1000, 13);
  expect(observe({ ...defaults, intensity: 0 }).current).toBe(0);
});

test("different cathode metals shift cutoff while preserving universal Planck slope h", () => {
  const zincBelow = observe(
    { frequency: 800, intensity: 100, reverse: 0 },
    "zinc",
  );
  expect(zincBelow.status).toBe("below");
  expect(zincBelow.current).toBe(0);

  const zincAbove = observe(
    { frequency: 1000, intensity: 100, reverse: 0 },
    "zinc",
  );
  expect(zincAbove.energy).toBeCloseTo(
    planck * (1000 - metals.zinc.cutoff),
    12,
  );

  const fitted = fitSlope([
    { frequency: 700, energy: maxEnergy(700, metals.sodium.cutoff)! },
    { frequency: 900, energy: maxEnergy(900, metals.sodium.cutoff)! },
    { frequency: 1050, energy: maxEnergy(1050, metals.sodium.cutoff)! },
  ]);
  expect(fitted).toBeCloseTo(planck, 12);
});

test("the current vanishes at the stopping point while electrons still leave the cathode", () => {
  const light = response(defaults);
  const stop = light.stop!;
  expect(currentAt(light, 0)).toBe(light.zeroBias);
  expect(currentAt(light, stop / 2)).toBeCloseTo(light.zeroBias / 2, 13);
  expect(currentAt(light, stop)).toBe(0);
  expect(currentAt(light, stop + 0.01)).toBe(0);
  expect(retardingSetting(stop)).toBeGreaterThanOrEqual(stop);
  expect(currentAt(light, retardingSetting(stop))).toBe(0);
  expect(
    currentAt(light, retardingSetting(stop) - limits.reverse.step),
  ).toBeGreaterThan(0);
  expect(tracks(light, 0).every((track) => track.reachesCollector)).toBe(true);
  expect(tracks(light, stop / 2).some((track) => track.reachesCollector)).toBe(
    true,
  );
  const blocked = tracks(light, stop * 2);
  expect(blocked.length).toBeGreaterThan(0);
  expect(
    blocked.every(
      (track) =>
        !track.reachesCollector && track.distance > 0 && track.distance < 0.5,
    ),
  ).toBe(true);
});

test("all supported frequencies fit the chart ranges, even just above cutoff", () => {
  for (
    let frequency = limits.frequency.min;
    frequency <= limits.frequency.max;
    frequency++
  ) {
    const settings = { frequency, intensity: 100, reverse: 0 };
    const light = observe(settings);
    expect(light.current).toBeGreaterThanOrEqual(0);
    expect(light.current).toBeLessThanOrEqual(currentLimit);
    if (light.stop !== null && light.stop > 0) {
      expect(retardingSetting(light.stop)).toBeLessThan(limits.reverse.max);
      expect(currentAt(light, limits.reverse.max)).toBe(0);
    }
  }
});

test("saved inputs are normalized independently of the observation mode and reference", () => {
  expect(normalizeSnapshot(null).settings).toEqual(defaults);
  expect(
    normalizeSnapshot({
      metal: "zinc",
      settings: { frequency: Infinity, reverse: 1.2366, intensity: -5 },
      reference: { intensity: 105 },
      view: "energy",
      support: "explore",
      showParticles: false,
      showTracks: false,
      samples: [700, 900, 900, "bad"],
    }),
  ).toEqual({
    metal: "zinc",
    settings: { frequency: 800, intensity: 0, reverse: 1.237 },
    reference: { frequency: 800, intensity: 100 },
    view: "energy",
    support: "explore",
    showParticles: false,
    showTracks: false,
    samples: [700, 900],
  });
  expect(normalizeSnapshot({ view: "invalid" }).view).toBe("current");
});
