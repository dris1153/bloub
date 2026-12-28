import { expect, expectTypeOf, test } from "vitest";

import { defineMaterial } from "../../packages/core/src/player/index.js";
import type { MaterialDefinition } from "../../packages/core/src/player/index.js";

test("direct materials infer options from defaults and support parameter overrides", () => {
  const material = defineMaterial({
    defaults: { strength: 0.5 },
    drawBody({ options, paint, colors }) {
      expectTypeOf(options.strength).toEqualTypeOf<number>();
      paint.body(colors.body);
    },
  });

  expectTypeOf(material.with).parameter(0).toEqualTypeOf<{ strength?: number }>();
  expect(material.with({ strength: 1 }).options.strength).toBe(1);
  expect(material.options.strength).toBe(0.5);
});

test("definitions require exactly one rendering entry point", () => {
  const drawBody = () => undefined;
  const create = () => ({ drawBody });
  expectTypeOf({ drawBody, create }).not.toMatchTypeOf<MaterialDefinition>();
  expectTypeOf({}).not.toMatchTypeOf<MaterialDefinition>();
  for (const input of [{}, { drawBody, create }, { drawBody: 1 }, { create: 1 }]) {
    expect(() => Reflect.apply(defineMaterial, undefined, [input])).toThrow(TypeError);
  }
});
