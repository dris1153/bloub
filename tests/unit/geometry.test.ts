import { expect, test } from "vitest";

import { VIEW_EXTENT } from "../../packages/core/src/constants.js";
import { radiusAt, SAMPLE_ANGLES } from "../../packages/core/src/geometry/silhouette.js";
import { createEngine, defineShape, SHAPES } from "../../packages/core/src/index.js";

test("preset eye travel cannot be edited or replaced through the catalog", () => {
  for (const shape of SHAPES) {
    expect(Reflect.set(shape.travel, 0, shape.travel[0]), shape.id).toBe(false);
    expect(Reflect.set(shape.travel, 1, shape.travel[1]), shape.id).toBe(false);
    expect(Reflect.set(shape, "travel", shape.travel), shape.id).toBe(false);
  }
});

test("custom eye travel stays independent of the caller's pair", () => {
  const travel: [number, number] = [0.4, 0.5];
  const shape = defineShape({ radii: [1], travel });

  travel[0] = 0;
  expect(shape.travel).toEqual([0.4, 0.5]);
  expect(Object.isFrozen(shape.travel)).toBe(true);
});

test("the last radius interpolates back to the first across the angular seam", () => {
  const profile = [1, 2, 3, 4];
  expect(radiusAt(profile, -Math.PI / 4)).toBeCloseTo(2.5);
  expect(radiusAt(profile, (7 * Math.PI) / 4)).toBeCloseTo(2.5);
  expect(radiusAt(profile, 2 * Math.PI)).toBe(1);
});

test("every preset keeps both eye outlines inside the clearance profile at extreme gaze", () => {
  for (const shape of SHAPES) {
    const avatar = createEngine({ shape });
    for (const yaw of [-65, 65]) {
      avatar.setLook({ yaw, pitch: 35, mix: 1, wander: 0 });
      const { eyes } = avatar.sample(0, 32);
      expect(eyes, shape.id).toHaveLength(2);
      for (const eye of eyes) {
        const overflow = eye.points.map(({ x, y }) => {
          const angle = Math.atan2(y, x);
          const limit = Math.min(radiusAt(shape.radii, angle), radiusAt(shape.safeRadii, angle));
          return Math.hypot(x, y) - limit;
        });
        expect(Math.max(...overflow), shape.id).toBeLessThanOrEqual(1e-9);
      }
    }
  }
});

test("an outline without any eye clearance omits both eyes", () => {
  const shape = defineShape({ radii: [1], safeRadii: [0] });
  expect(createEngine({ shape }).sample(0).eyes).toEqual([]);
});

test("an oversized, shifted outline still fits the canvas after rotation", () => {
  const shape = defineShape({ radii: [1, 0.5, 1.2, 0.9], zoom: 4, shiftY: 3 });
  const { transform, body } = createEngine({ shape, state: "think" }).sample(0);
  const cos = Math.cos(transform.roll);
  const sin = Math.sin(transform.roll);
  const extents = SAMPLE_ANGLES.map((angle, i) => {
    const x = body.radii[i]! * Math.cos(angle) * transform.scaleX;
    const y = body.radii[i]! * Math.sin(angle) * transform.scaleY;
    return Math.max(
      Math.abs(transform.x + x * cos - y * sin),
      Math.abs(transform.y + x * sin + y * cos),
    );
  });

  expect(Math.max(...extents)).toBeLessThanOrEqual(VIEW_EXTENT / 2);
});

test("optical sizing enlarges the eyes of small avatars without changing the body", () => {
  const avatar = createEngine();
  const icon = avatar.sample(0, 32);
  const full = avatar.sample(0, 320);
  expect(icon.transform).toEqual(full.transform);
  expect(icon.eyes[0]!.width).toBeGreaterThan(full.eyes[0]!.width);
});

test("a sampled frame cannot overwrite another avatar's cached outline", () => {
  const circle = SHAPES.find((shape) => shape.id === "circle")!;
  const first = createEngine({ shape: circle });
  const second = createEngine({ shape: circle });
  const { radii } = first.sample(0).body;

  expect(radii).toBe(second.sample(0).body.radii);
  expect(Reflect.set(radii, 0, radii[0])).toBe(false);
  expect(Reflect.set(circle.safeRadii, 0, circle.safeRadii[0])).toBe(false);
});

test("sampling keeps custom definitions read-only and leaves caller-owned arrays alone", () => {
  const radii = SAMPLE_ANGLES.map(() => 1);
  const custom = defineShape({ radii });
  const engine = createEngine({ shape: custom });

  expect(engine.sample(0).body.radii).toBe(custom.radii);
  expect(Object.isFrozen(custom.radii)).toBe(true);
  expect(Object.isFrozen(radii)).toBe(false);
});

test.each([1, SAMPLE_ANGLES.length])(
  "engines sharing raw %i-point geometry expose a stable read-only outline",
  (length) => {
    const radii = Array<number>(length).fill(1);
    const shape = { radii, zoom: 1, shiftY: 0 };
    const first = createEngine({ shape });
    const second = createEngine({ shape });
    const outline = first.sample(0).body.radii;

    expect(Reflect.set(outline, 0, 0)).toBe(false);
    const other = second.sample(0);
    expect(other.body.radii).toBe(outline);
    expect(other.eyes).toHaveLength(2);
    expect(outline).toHaveLength(SAMPLE_ANGLES.length);
    expect(outline[0]).toBe(1);
    expect(radii[0]).toBe(1);
    expect(Object.isFrozen(radii)).toBe(false);
  },
);

test("frozen short outlines still use the full sample grid", () => {
  const shape = { radii: Object.freeze([1]), zoom: 1, shiftY: 0 };
  const outline = createEngine({ shape }).sample(0).body.radii;

  expect(outline).toHaveLength(SAMPLE_ANGLES.length);
  expect(Object.isFrozen(outline)).toBe(true);
});

test("fitting snapshots full-length body and clearance arrays without freezing them", () => {
  const radii = SAMPLE_ANGLES.map(() => 1);
  const safeRadii = SAMPLE_ANGLES.map(() => 0.8);
  const shape = { radii, safeRadii, zoom: 1, shiftY: 0 };
  const engine = createEngine({ shape });
  const before = engine.sample(0);

  radii.fill(0);
  safeRadii.fill(0);
  expect(before.body.radii[0]).toBe(1);
  expect(before.eyes).toHaveLength(2);
  expect(engine.sample(0)).toEqual(before);
});
