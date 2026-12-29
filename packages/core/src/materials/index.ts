import type { MaterialId } from "../material.js";
import type { SurfaceFactory } from "../webgl/surface.js";
import { factoryOf } from "./custom.js";
import type { MaterialValue } from "./custom.js";
import { createFlat } from "./flat/index.js";

/** Default finish for avatars without a material selection. */
const DEFAULT_MATERIAL = "flat";

/** Only optional finishes need a separate download. */
const LOADERS = {
  plush: () => import("./plush/index.js").then((module) => module.createPlush),
  sticker: () => import("./sticker/index.js").then((module) => module.createSticker),
  matrix: () => import("./matrix/index.js").then((module) => module.createMatrix),
} satisfies Record<Exclude<MaterialId, "flat">, () => Promise<SurfaceFactory>>;
/** Reuse loaded code synchronously. GPU resources remain local to the device. */
const factories = new Map<MaterialId, SurfaceFactory>();

function isValidMaterial(value: MaterialValue) {
  if (typeof value === "string") {
    return value === DEFAULT_MATERIAL || Object.hasOwn(LOADERS, value);
  }
  return value?.type === "custom" && typeof factoryOf(value) === "function";
}

/** Plush always responds to the pointer. Custom materials opt in. */
function usesContact(material: MaterialValue) {
  return typeof material === "string" ? material === "plush" : material.contact;
}

function loadMaterial(material: MaterialValue): SurfaceFactory | Promise<SurfaceFactory> {
  if (typeof material !== "string") {
    return factoryOf(material);
  }
  if (material === DEFAULT_MATERIAL) {
    return createFlat;
  }
  return (
    factories.get(material) ??
    LOADERS[material]().then((factory) => {
      factories.set(material, factory);
      return factory;
    })
  );
}

function sameMaterial(a: MaterialValue, b: MaterialValue) {
  if (a === b) {
    return true;
  }
  if (typeof a === "string" || typeof b === "string" || factoryOf(a) !== factoryOf(b)) {
    return false;
  }
  const left = a.options;
  const right = b.options;
  return Object.keys(left).every((key) =>
    Object.is(Reflect.get(left, key), Reflect.get(right, key)),
  );
}

export { DEFAULT_MATERIAL, isValidMaterial, loadMaterial, sameMaterial, usesContact };
