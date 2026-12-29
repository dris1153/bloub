import { expect, expectTypeOf, test } from "vitest";

import { usesContact } from "../../packages/core/src/materials/index.js";
import { defineMaterial, MATERIALS } from "../../packages/core/src/player/index.js";
import type { MaterialValue } from "../../packages/core/src/player/index.js";
import { resolveOptions } from "../../packages/core/src/player/options.js";

test("only plush accepts pointer contact among built-in materials, even with follow off", () => {
  for (const material of MATERIALS) {
    const { scene } = resolveOptions({ material, follow: false });
    expect(usesContact(scene.material)).toBe(material === "plush");
  }
});

test("plush requires the material ID and rejects brush options", () => {
  for (const material of [
    { type: "plush" },
    { type: "plush", brush: true },
    { type: "plush", brush: false },
  ] as const) {
    expectTypeOf(material).not.toMatchTypeOf<MaterialValue>();
    expect(() => Reflect.apply(resolveOptions, undefined, [{ material }])).toThrow(
      "Invalid material",
    );
  }
});

test("custom materials use their private factory instead of a public type tag", () => {
  const drawBody = () => undefined;
  const tint = defineMaterial({ defaults: { strength: 1 }, drawBody });
  for (const material of [defineMaterial({ drawBody }), tint, tint.with({ strength: 0.5 })]) {
    expectTypeOf(material).not.toHaveProperty("type");
    expect(material).not.toHaveProperty("type");
    expect(resolveOptions({ material }).scene.material).toBe(material);
  }

  const material = { type: "custom", name: "tint", contact: false, options: {} };
  expect(() => Reflect.apply(resolveOptions, undefined, [{ material }])).toThrow(
    "Invalid material",
  );
});
