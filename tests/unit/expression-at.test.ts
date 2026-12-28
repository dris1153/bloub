import { expect, test } from "vitest";

import {
  createEngine,
  defineExpression,
  EXPRESSIONS,
  expressionAt,
} from "../../packages/core/src/index.js";
import type { EyeShape, Face } from "../../packages/core/src/index.js";

function eyeFixtures() {
  const values = { width: 0.3, height: 0.4, tilt: 7, open: 0.8, bend: 0.1, dy: 0.03, oval: 0.5 };
  class Eye implements EyeShape {
    readonly #shape = values;

    get width() {
      return this.#shape.width;
    }

    get height() {
      return this.#shape.height;
    }

    get tilt() {
      return this.#shape.tilt;
    }

    get open() {
      return this.#shape.open;
    }

    get bend() {
      return this.#shape.bend;
    }

    get dy() {
      return this.#shape.dy;
    }

    get oval() {
      return this.#shape.oval;
    }
  }

  const face = EXPRESSIONS[0]!;
  const source = { ...face, eyes: [new Eye(), new Eye()] as const };
  const plain = { ...face, eyes: [values, values] as const };
  return { source, plain };
}

test("optical sizing keeps eye geometry exposed by prototype getters", () => {
  const { source, plain } = eyeFixtures();
  const scaled = expressionAt(source, "center", 32);
  const expected = expressionAt(plain, "center", 32);
  expect(scaled.eyes).toEqual(expected.eyes);
  expect(createEngine({ face: scaled }).sample(0)).toEqual(
    createEngine({ face: expected }).sample(0),
  );
  expect(source.eyes[0].width).toBe(plain.eyes[0].width);
});

test("a derived expression keeps inherited geometry and applies getter-backed overrides", () => {
  const { source, plain } = eyeFixtures();
  class Lid {
    get open() {
      return 0.3;
    }
  }

  const derived = defineExpression({ from: source, left: new Lid() });
  expect(derived.eyes).toEqual([{ ...plain.eyes[0], open: 0.3 }, plain.eyes[1]]);
  expect(source.eyes[0].open).toBe(plain.eyes[0].open);
});

test("animated poses can adjust eyes supplied through getters", () => {
  const { source, plain } = eyeFixtures();
  for (const state of ["listen", "speak"] as const) {
    const avatar = createEngine({ face: source, state });
    const control = createEngine({ face: plain, state });
    expect(avatar.sample(0.3, 64)).toEqual(control.sample(0.3, 64));
  }
});

test("a partial view overrides only the requested gaze angle on a class instance", () => {
  class Gaze {
    get yaw() {
      return 10;
    }

    get pitch() {
      return 5;
    }

    get roll() {
      return -2;
    }
  }

  class View {
    get yaw() {
      return 20;
    }
  }

  const face = { ...EXPRESSIONS[0]!, gaze: new Gaze() };
  expect(expressionAt(face, new View(), 32).gaze).toEqual({ yaw: 20, pitch: 5, roll: -2 });
  expect(face.gaze.yaw).toBe(10);
});

test("view and size adjustments preserve methods on a face subtype", () => {
  const base = EXPRESSIONS[0]!;
  class Portrait implements Face {
    get gaze() {
      return base.gaze;
    }

    get eyes() {
      return base.eyes;
    }

    get gap() {
      return base.gap;
    }

    get label() {
      return "portrait";
    }

    eyeWidth() {
      return this.eyes[0].width;
    }
  }

  const face = new Portrait();
  for (const view of ["auto", "center", { yaw: 15 }] as const) {
    const sized = expressionAt(face, view, 32);
    expect(sized).toBeInstanceOf(Portrait);
    expect(sized.label).toBe("portrait");
    expect(sized.eyeWidth()).toBe(sized.eyes[0].width);
    expect(sized.eyeWidth()).toBeGreaterThan(face.eyeWidth());
  }
});
