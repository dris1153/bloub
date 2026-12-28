import { expect, test } from "vitest";

import { resolveOptions } from "../../packages/core/src/player/options.js";

test("a patch snapshots fields, replaces nested values and clears explicit undefined", () => {
  const initial = { size: 96, level: 0.6, view: { pitch: 20 } };
  const first = resolveOptions(initial);
  initial.size = 128;
  const next = resolveOptions({ view: { yaw: 15 } }, first, "patch");
  const expected = resolveOptions({ view: { yaw: 15 } });

  expect(next.scene.size).toBe(96);
  expect(next.scene.face.gaze).toEqual(expected.scene.face.gaze);
  expect(next.level).toBe(0.6);
  expect(resolveOptions({ level: undefined }, next, "patch").level).toBeUndefined();
});

test("patches keep the distinction between a shape default and an explicit color", () => {
  const start = resolveOptions({ shape: "cloud", color: "blue" });
  const changed = resolveOptions({ shape: "ghost" }, start, "patch");
  const cleared = resolveOptions({ color: undefined }, changed, "patch");

  expect(changed.scene.colors).toBe(start.scene.colors);
  expect(cleared.scene.colors).toEqual(resolveOptions({ shape: "ghost" }).scene.colors);
  expect(cleared.scene.colors).not.toEqual(start.scene.colors);
});
