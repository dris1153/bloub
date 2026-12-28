import { MAX_EYE_GAP } from "../constants.js";
import { createFace, eye, eyePair, opticalFace } from "../geometry/face.js";
import type { Face, EyeShape, HeadGaze } from "../geometry/face.js";
import { checkDefinition, checkFields, checkNumber } from "../validation.js";
import { createLookup } from "./lookup.js";

type ExpressionId = (typeof expressions)[number]["id"];

type View = "auto" | keyof typeof views;

interface Expression extends Face {
  readonly id: ExpressionId;
}

/** Eye properties accepted by patches and compared when updating the resting face. */
const EYE_FIELDS = ["width", "height", "tilt", "open", "bend", "dy", "oval"] as const;
/** Head angles in degrees that can be overridden independently. */
const GAZE_FIELDS = ["yaw", "pitch", "roll"] as const;

/** Resting gaze in degrees, center spacing and eye dimensions in reference radii. */
const expressions = [
  { id: "natural", ...createFace([12, 8, -4], 0.535, eyePair(0.216, 0.453)) },
  { id: "focus", ...createFace([0, -5, 0], 0.45, eyePair(0.245, 0.218, 0, 0, 0.005, 0.84)) },
  {
    id: "curious",
    ...createFace([11, 11, -7], 0.605, [
      eye(0.366, 0.51, 0, 0, 0, 0.66),
      eye(0.195, 0.245, 0, 0, -0.055, 0.78),
    ]),
  },
  {
    id: "unsure",
    ...createFace([-5, 0, 3], 0.584, [
      eye(0.397, 0.142, -18, 0, -0.109),
      eye(0.244, 0.382, 0, 0, 0.058, 0.25),
    ]),
  },
  { id: "smile", ...createFace([0, 3, 0], 0.674, eyePair(0.478, 0.134, 0, 0.108, -0.072)) },
  { id: "surprise", ...createFace([0, 3, 0], 0.762, eyePair(0.422, 0.422, 0, 0, 0.04, 1)) },
  { id: "concern", ...createFace([0, -12, 0], 0.588, eyePair(0.42, 0.15, -34, -0.022, 0.06)) },
  { id: "firm", ...createFace([0, 1, 0], 0.732, eyePair(0.422, 0.16, 33, 0, 0.03)) },
  { id: "drowsy", ...createFace([-5, -10, 5], 0.644, eyePair(0.42, 0.144, 0, -0.05, 0.115)) },
] as const;
/** Fixed camera angles in degrees, shared by every expression using the same view. */
const views = {
  center: Object.freeze({ yaw: 0, pitch: 0, roll: 0 }),
  up: Object.freeze({ yaw: 28.49, pitch: 28.62, roll: -13 }),
  side: Object.freeze({ yaw: -30, pitch: 3, roll: 4 }),
};

/** Resting faces before view and size adjustments. */
const EXPRESSIONS: readonly Expression[] = Object.freeze(expressions.map(freezeExpression));
/** Resting expression when none is selected. */
const DEFAULT_EXPRESSION = "natural" satisfies ExpressionId;

/** Resolve a built-in expression by its catalog ID. */
const findExpression = createLookup(EXPRESSIONS);

/** Keep the style across view changes without treating a user-provided name as a preset. */
const STYLE = Symbol("expression");

type ViewValue = View | Partial<HeadGaze>;

type ExpressionValue = ExpressionId | Face;

type Blink = (eye: EyeShape, side: "left" | "right") => EyeShape;

interface MotionStyle {
  readonly durationScale?: number;
  readonly amplitude?: number;
}

interface ExpressionOptions {
  readonly name?: string;
  readonly from?: ExpressionValue;
  readonly gap?: number;
  readonly gaze?: Partial<HeadGaze>;
  readonly both?: Partial<EyeShape>;
  readonly left?: Partial<EyeShape>;
  readonly right?: Partial<EyeShape>;
  readonly motion?: MotionStyle;
  readonly blink?: Blink;
}

interface Style extends MotionStyle {
  readonly preset: ExpressionId;
  readonly blink: Blink | undefined;
}

interface CustomExpression extends Face {
  readonly name: string;
  readonly [STYLE]: Style;
}

/** Freeze only geometry created for a preset or a new custom definition. */
function freezeExpression<T extends Face>(expression: T) {
  Object.freeze(expression.gaze);
  Object.freeze(expression.eyes[0]);
  Object.freeze(expression.eyes[1]);
  Object.freeze(expression.eyes);
  return Object.freeze(expression);
}

function styleOf(face: Face): Style | undefined {
  return STYLE in face ? (face as CustomExpression)[STYLE] : undefined;
}

function presetOf(face: Face): ExpressionId {
  const id = "id" in face ? face.id : undefined;
  const preset = typeof id === "string" ? findExpression(id) : undefined;
  return preset?.id ?? DEFAULT_EXPRESSION;
}

function sameGaze(a: HeadGaze, b: HeadGaze) {
  return a === b || (a.yaw === b.yaw && a.pitch === b.pitch && a.roll === b.roll);
}

function sameEye(a: EyeShape, b: EyeShape) {
  return a === b || EYE_FIELDS.every((key) => a[key] === b[key]);
}

/** A new view can supply fresh eye objects even when only the gaze changed. */
function sameExpression(a: Face, b: Face) {
  if (a === b) {
    return true;
  }
  const first = styleOf(a);
  const second = styleOf(b);
  return (
    a.gap === b.gap &&
    sameEye(a.eyes[0], b.eyes[0]) &&
    sameEye(a.eyes[1], b.eyes[1]) &&
    (first?.preset ?? presetOf(a)) === (second?.preset ?? presetOf(b)) &&
    first?.blink === second?.blink &&
    first?.amplitude === second?.amplitude &&
    first?.durationScale === second?.durationScale
  );
}

function validEye(e: EyeShape) {
  return (
    !!e &&
    Number.isFinite(e.width) &&
    e.width > 0 &&
    Number.isFinite(e.height) &&
    e.height > 0 &&
    Number.isFinite(e.open) &&
    e.open >= 0 &&
    e.open <= 1 &&
    Number.isFinite(e.tilt) &&
    (e.bend === undefined || Number.isFinite(e.bend)) &&
    (e.dy === undefined || Number.isFinite(e.dy)) &&
    (e.oval === undefined || (Number.isFinite(e.oval) && e.oval >= 0 && e.oval <= 1))
  );
}

function validGaze(g: HeadGaze) {
  return !!g && Number.isFinite(g.yaw) && Number.isFinite(g.pitch) && Number.isFinite(g.roll);
}

/** Read only geometry keys, including inherited getters and explicit overrides. */
function geometryFields<T extends object, K extends keyof T>(source: T, fields: readonly K[]) {
  const copy: Partial<T> = {};
  for (const field of fields) {
    if (field in source) {
      copy[field] = source[field];
    }
  }
  return copy as Pick<T, K>;
}

/** Check the requested geometry before a blend or a later override can mask bad input. */
function patchEye(base: EyeShape, ...patches: Partial<EyeShape>[]): EyeShape {
  let result = base;
  for (const patch of patches) {
    checkFields(patch, EYE_FIELDS, "eye");
    result = { ...result, ...geometryFields(patch, EYE_FIELDS) };
    if (!validEye(result)) {
      throw new RangeError("Invalid eye geometry");
    }
  }
  return result;
}

function patchGaze(base: HeadGaze, patch: Partial<HeadGaze>): HeadGaze {
  checkFields(patch, GAZE_FIELDS, "gaze");
  const result = { ...geometryFields(base, GAZE_FIELDS), ...geometryFields(patch, GAZE_FIELDS) };
  if (!validGaze(result)) {
    throw new RangeError("Expected finite gaze angles");
  }
  return result;
}

/** Validate the same eye values that poses will later adjust. */
function readEye(source: EyeShape) {
  if (!source || typeof source !== "object") {
    return undefined;
  }
  const shape = geometryFields(source, EYE_FIELDS);
  return validEye(shape) ? shape : undefined;
}

/** Keep metadata lazy. Accessors may depend on private fields of their original receiver. */
function withMetadata<T extends object>(source: T, geometry: T): T {
  const prototype = Object.getPrototypeOf(source);
  const result: T =
    prototype === Object.prototype
      ? geometry
      : Object.create(prototype, Object.getOwnPropertyDescriptors(geometry));
  let owner: object | null = source;
  while (owner && owner !== Object.prototype) {
    for (const key of Reflect.ownKeys(owner)) {
      if (Object.hasOwn(result, key)) {
        continue;
      }
      const descriptor = Object.getOwnPropertyDescriptor(owner, key);
      if (!descriptor) {
        continue;
      }
      if (descriptor.get) {
        descriptor.get = descriptor.get.bind(source);
      } else if (owner !== source) {
        continue;
      }
      Object.defineProperty(result, key, descriptor);
    }
    owner = Object.getPrototypeOf(owner);
  }
  return result;
}

function resolveExpression(value: ExpressionValue): Face | undefined {
  if (typeof value === "string") {
    return findExpression(value);
  }
  if (!value || typeof value !== "object") {
    return undefined;
  }
  const { gap, gaze, eyes } = value;
  if (
    !Number.isFinite(gap) ||
    gap <= 0 ||
    gap > MAX_EYE_GAP ||
    !validGaze(gaze) ||
    !Array.isArray(eyes) ||
    eyes.length !== 2
  ) {
    return undefined;
  }
  const left = readEye(eyes[0]);
  const right = readEye(eyes[1]);
  if (!left || !right) {
    return undefined;
  }

  // Playback needs only geometry and the style selected by the original expression.
  const style = styleOf(value);
  return {
    gap,
    gaze,
    eyes: [left, right],
    ...(style ? { [STYLE]: style } : { id: presetOf(value) }),
  };
}

function defineExpression(options: ExpressionOptions): CustomExpression {
  checkDefinition(
    options,
    ["name", "from", "gap", "gaze", "both", "left", "right", "motion", "blink"],
    "expression",
  );
  const {
    from = DEFAULT_EXPRESSION,
    motion = {},
    gaze = {},
    both = {},
    left = {},
    right = {},
  } = options;
  const base = resolveExpression(from);
  if (!base) {
    throw new TypeError("Invalid expression.from");
  }
  checkFields(motion, ["durationScale", "amplitude"], "motion");
  if (motion.durationScale !== undefined) {
    checkNumber(motion.durationScale, "durationScale", Number.MIN_VALUE);
  }
  if (motion.amplitude !== undefined) {
    checkNumber(motion.amplitude, "amplitude", 0);
  }
  if (options.blink !== undefined && typeof options.blink !== "function") {
    throw new TypeError("Expected a blink function");
  }
  const inherited = styleOf(base);
  const style: Style = {
    ...inherited,
    preset: inherited?.preset ?? presetOf(base),
    ...motion,
    blink: options.blink ?? inherited?.blink,
  };
  const direction = patchGaze(base.gaze, gaze);
  const eyes: Face["eyes"] = [
    patchEye(base.eyes[0], both, left),
    patchEye(base.eyes[1], both, right),
  ];
  const gap = checkNumber(
    options.gap === undefined ? base.gap : options.gap,
    "gap",
    Number.MIN_VALUE,
    MAX_EYE_GAP,
  );
  return freezeExpression({
    name: options.name ?? "custom",
    [STYLE]: Object.freeze(style),
    gaze: direction,
    gap,
    eyes,
  });
}

/** The player applies optical sizing after sampling the animated pose. */
function expressionView(expression: Face, view: ViewValue): Face {
  if (view === "auto") {
    return expression;
  }
  if (typeof view === "string" && !Object.hasOwn(views, view)) {
    throw new TypeError("Invalid view");
  }

  const gaze = typeof view === "string" ? views[view] : patchGaze(expression.gaze, view);
  return { ...expression, gaze };
}

/** Resolve a resting expression for headless use at a fixed size. */
function expressionAt<T extends Face>(expression: T, view: ViewValue, size: number): T;
function expressionAt(expression: ExpressionId, view: ViewValue, size: number): Expression;
function expressionAt(expression: ExpressionValue, view: ViewValue, size: number): Face;
function expressionAt(expression: ExpressionValue, view: ViewValue, size: number): Face {
  checkNumber(size, "size", Number.MIN_VALUE);
  const face = resolveExpression(expression);
  if (!face) {
    throw new TypeError("Invalid expression");
  }
  const sized = opticalFace(expressionView(face, view), size);
  if (typeof expression === "string") {
    return { ...face, ...sized };
  }
  const [left, right] = expression.eyes;
  return withMetadata(expression, {
    ...sized,
    eyes: [withMetadata(left, sized.eyes[0]), withMetadata(right, sized.eyes[1])],
  });
}

export {
  EXPRESSIONS,
  DEFAULT_EXPRESSION,
  expressionAt,
  expressionView,
  defineExpression,
  resolveExpression,
  styleOf,
  presetOf,
  sameExpression,
  sameGaze,
  patchEye,
  patchGaze,
  validEye,
  validGaze,
};

export type {
  ExpressionId,
  Expression,
  View,
  ExpressionOptions,
  ExpressionValue,
  CustomExpression,
  ViewValue,
};
