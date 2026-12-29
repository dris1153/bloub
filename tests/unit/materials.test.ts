import { expect, expectTypeOf, test } from "vitest";

import { usesContact } from "../../packages/core/src/materials/index.js";
import { MATERIALS } from "../../packages/core/src/player/index.js";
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
