import { expect, test } from "vitest";

import { resolveOptions } from "../../packages/core/src/player/options.js";

test("patch distinguishes omitted, cleared and replaced top-level options", () => {
  const initial = resolveOptions({
    state: "speak",
    level: 0.5,
    speech: { time: 0, accents: [1], ended: true },
  });
  const speech = { time: 1, accents: [1] };
  const changed = resolveOptions({ speech }, initial, "patch");
  expect(changed.level).toBe(0.5);
  expect(changed.speech?.ended).toBe(false);
  expect(resolveOptions({ level: undefined }, changed, "patch").level).toBeUndefined();
  expect(resolveOptions({}, changed).speech).toBeUndefined();
});
