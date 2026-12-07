import { expect, test } from "bun:test";
import {
  angleValue,
  defaultAngle,
  defaultMiddleAngle,
  evaluateSystem,
  normalizeSnapshot,
  rotationDelta,
  transmission,
} from "../model/malus";

test("parallel, diagonal and crossed axes transmit all, half and none of the incident intensity", () => {
  expect(transmission(0)).toEqual({ amplitude: 1, intensity: 1 });
  expect(transmission(45).amplitude).toBeCloseTo(Math.SQRT1_2, 14);
  expect(transmission(45).intensity).toBeCloseTo(0.5, 14);
  expect(transmission(90)).toEqual({ amplitude: 0, intensity: 0 });
  expect(transmission(180)).toEqual(transmission(0));
});

test("the intensity is bounded and symmetric about extinction across the full sweep", () => {
  for (let angle = 0; angle <= 90; angle++) {
    expect(transmission(angle).intensity).toBeCloseTo(
      transmission(180 - angle).intensity,
      14,
    );
    expect(transmission(angle).intensity).toBeGreaterThanOrEqual(0);
    expect(transmission(angle).intensity).toBeLessThanOrEqual(1);
    if (angle > 0)
      expect(transmission(angle).intensity).toBeLessThan(
        transmission(angle - 1).intensity,
      );
  }
});

test("three-polarizer paradox restores 25% transmission when a 45° middle polarizer sits between crossed filters", () => {
  const crossed = evaluateSystem(90, "polarized", false, 45);
  expect(crossed.totalIntensity).toBe(0);

  const paradox = evaluateSystem(90, "polarized", true, 45);
  expect(paradox.afterP2Intensity).toBeCloseTo(0.5, 14);
  expect(paradox.amplitude).toBeCloseTo(0.5, 14);
  expect(paradox.intensity).toBeCloseTo(0.25, 14);
  expect(paradox.totalIntensity).toBeCloseTo(0.25, 14);

  const naturalHalf = evaluateSystem(45, "unpolarized", false, 45);
  expect(naturalHalf.afterP1Intensity).toBe(0.5);
  expect(naturalHalf.totalIntensity).toBeCloseTo(0.25, 14);
  expect(naturalHalf.absorbed).toBeCloseTo(0.75, 14);
});

test("empty and invalid saves restore the default, and finite saves are rounded and clamped", () => {
  const initial = {
    angle: defaultAngle,
    source: "polarized" as const,
    middleEnabled: false,
    middleAngle: defaultMiddleAngle,
    showWave: true,
    showGuides: true,
    observation: "curve" as const,
    support: "formula" as const,
    samples: [],
  };
  for (const raw of [
    null,
    [],
    {},
    { angle: "60" },
    { angle: NaN },
    { angle: Infinity },
  ]) {
    expect(normalizeSnapshot(raw)).toEqual(initial);
  }
  expect(normalizeSnapshot({ angle: -3 }).angle).toBe(0);
  expect(normalizeSnapshot({ angle: 200 }).angle).toBe(180);
  expect(normalizeSnapshot({ angle: 67.6 }).angle).toBe(68);
  expect(
    normalizeSnapshot({
      angle: 90,
      source: "unpolarized",
      middleEnabled: true,
      middleAngle: 44.6,
      showWave: false,
      showGuides: false,
      observation: "vector",
      support: "explore",
      samples: [0, 45, 45, 90, 210, "bad"],
    }),
  ).toEqual({
    angle: 90,
    source: "unpolarized",
    middleEnabled: true,
    middleAngle: 45,
    showWave: false,
    showGuides: false,
    observation: "vector",
    support: "explore",
    samples: [0, 45, 90, 180],
  });
  expect(angleValue(0)).toBe(0);
  expect(angleValue(180)).toBe(180);
});

test("the dial measures shortest pointer motion across the atan2 seam", () => {
  expect(rotationDelta(178, -176)).toBe(6);
  expect(rotationDelta(-178, 176)).toBe(-6);
  expect(rotationDelta(0, 45)).toBe(45);
  expect(rotationDelta(83, 80)).toBe(-3);
});
