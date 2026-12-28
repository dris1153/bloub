import { expect, test } from "vitest";

import {
  createEngine,
  defineExpression,
  EXPRESSIONS,
  expressionAt,
} from "../../packages/core/src/index.js";

test.each(["center", "up", "side"] as const)(
  "a write through the %s view cannot redirect another avatar",
  (view) => {
    const first = expressionAt(EXPRESSIONS[0]!, view, 32);
    const second = expressionAt(EXPRESSIONS[1]!, view, 64);
    const avatar = createEngine({ face: second });
    const before = avatar.sample(0);
    const yaw = second.gaze.yaw;

    const written = Reflect.set(first.gaze, "yaw", 30);

    expect(expressionAt(EXPRESSIONS[1]!, view, 64).gaze.yaw).toBe(yaw);
    expect(avatar.sample(0)).toEqual(before);
    expect(written).toBe(false);
  },
);

test("the automatic view cannot overwrite a preset's resting gaze", () => {
  for (const preset of EXPRESSIONS) {
    const { gaze } = expressionAt(preset, "auto", 32);
    expect(Reflect.set(gaze, "yaw", gaze.yaw), preset.id).toBe(false);
  }
});

test("the expression catalog protects each preset and both eyes", () => {
  for (const preset of EXPRESSIONS) {
    expect(Object.isFrozen(preset), preset.id).toBe(true);
    expect(Object.isFrozen(preset.gaze), preset.id).toBe(true);
    expect(Object.isFrozen(preset.eyes), preset.id).toBe(true);
    for (const eye of preset.eyes) {
      expect(Object.isFrozen(eye), preset.id).toBe(true);
    }
  }
  expect(Object.isFrozen(EXPRESSIONS)).toBe(true);
});

test("sizing and defining expressions leave caller-owned geometry writable", () => {
  const face = structuredClone(EXPRESSIONS[0]!);
  const view = { yaw: 5 };
  const custom = defineExpression({ from: face, gaze: view });
  expressionAt(face, "auto", 32);
  expressionAt(face, view, 32);

  view.yaw = 10;
  expect(Reflect.set(face.gaze, "yaw", 20)).toBe(true);
  expect(Reflect.set(face.eyes[0], "width", 1)).toBe(true);
  expect(Reflect.set(face.eyes, 0, face.eyes[1])).toBe(true);
  expect(Reflect.set(face, "gap", 1)).toBe(true);
  expect(custom.gaze.yaw).toBe(5);
  expect(Reflect.set(custom.gaze, "yaw", 20)).toBe(false);
});
