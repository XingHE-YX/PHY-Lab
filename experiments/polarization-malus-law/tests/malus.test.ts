import { expect, test } from "bun:test";
import {
  angleValue,
  defaultAngle,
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

test("empty and invalid saves restore the default, and finite saves are rounded and clamped", () => {
  for (const raw of [
    null,
    [],
    {},
    { angle: "60" },
    { angle: NaN },
    { angle: Infinity },
  ]) {
    expect(normalizeSnapshot(raw)).toEqual({ angle: defaultAngle });
  }
  expect(normalizeSnapshot({ angle: -3 })).toEqual({ angle: 0 });
  expect(normalizeSnapshot({ angle: 200 })).toEqual({ angle: 180 });
  expect(normalizeSnapshot({ angle: 67.6 })).toEqual({ angle: 68 });
  expect(angleValue(0)).toBe(0);
  expect(angleValue(180)).toBe(180);
});

test("the dial measures shortest pointer motion across the atan2 seam", () => {
  expect(rotationDelta(178, -176)).toBe(6);
  expect(rotationDelta(-178, 176)).toBe(-6);
  expect(rotationDelta(0, 45)).toBe(45);
  expect(rotationDelta(83, 80)).toBe(-3);
});
