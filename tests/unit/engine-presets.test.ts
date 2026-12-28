import { expect, expectTypeOf, test } from "vitest";

import {
  createEngine,
  defineExpression,
  EXPRESSIONS,
  expressionAt,
  SHAPES,
} from "../../packages/core/src/index.js";
import type { Expression } from "../../packages/core/src/index.js";

test("preset IDs select the same geometry and expression as catalog entries", () => {
  for (const shape of SHAPES) {
    expect(createEngine({ shape: shape.id }).sample(0)).toEqual(createEngine({ shape }).sample(0));
  }
  for (const face of EXPRESSIONS) {
    expect(createEngine({ face: face.id }).sample(0)).toEqual(createEngine({ face }).sample(0));
    expect(expressionAt(face.id, "center", 32)).toEqual(expressionAt(face, "center", 32));
  }
});

test("setting IDs preserves transitions from the visible pose", () => {
  const ids = createEngine({ shape: "cloud", face: "smile" });
  const objects = createEngine({ shape: "cloud", face: "smile" });
  ids.setShape("ghost", 1);
  ids.setFace("curious", 1);
  objects.setShape(
    SHAPES.find((shape) => shape.id === "ghost")!,
    1,
  );
  objects.setFace(
    EXPRESSIONS.find((face) => face.id === "curious")!,
    1,
  );
  for (const time of [1, 1.1, 2]) {
    expect(ids.sample(time)).toEqual(objects.sample(time));
  }
});

test("expressionAt preserves face subtypes and returns a preset for an ID", () => {
  const face = defineExpression({ from: "smile", name: "soft" });
  expectTypeOf(expressionAt(face, "auto", 32)).toEqualTypeOf<typeof face>();
  expectTypeOf(expressionAt("smile", "auto", 32)).toEqualTypeOf<Expression>();
  expect(expressionAt(face, "auto", 32).name).toBe("soft");
});

test("unknown IDs fail before they can change the running engine", () => {
  const engine = createEngine();
  const unknown = "missing";
  expect(() => Reflect.apply(createEngine, undefined, [{ face: unknown }])).toThrow(TypeError);
  expect(() => Reflect.apply(createEngine, undefined, [{ shape: unknown }])).toThrow(TypeError);
  expect(() => Reflect.apply(engine.setShape, engine, [unknown, 0])).toThrow(TypeError);
  expect(() => Reflect.apply(engine.setFace, engine, [unknown, 0])).toThrow(TypeError);
  expect(() => Reflect.apply(expressionAt, undefined, [unknown, "auto", 32])).toThrow(TypeError);
  expect(engine.sample(1)).toEqual(createEngine().sample(1));
});

test("expressionAt rejects invalid faces before view and size adjustments can mask them", () => {
  const face = EXPRESSIONS[0]!;
  const [left, right] = face.eyes;
  for (const invalid of [
    { ...face, gap: 3 },
    { ...face, gaze: { ...face.gaze, yaw: NaN } },
    { ...face, eyes: [{ ...left, width: NaN }, right] as const },
  ]) {
    expect(() => expressionAt(invalid, "center", 32)).toThrow(TypeError);
  }
});
