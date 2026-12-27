/** Built-in finishes in display order. */
const MATERIALS = ["flat", "plush", "sticker", "matrix"] as const;

type MaterialId = (typeof MATERIALS)[number];

/** Interaction options for the plush finish. */
interface PlushOptions {
  readonly type: "plush";
  /** Comb and press the coat with a pointer, independently of gaze tracking. Off by default. */
  readonly brush?: boolean | undefined;
}

type MaterialSettings =
  | { readonly type: Exclude<MaterialId, "plush"> }
  | { readonly type: "plush"; readonly brush: boolean };

export { MATERIALS };
export type { MaterialId, MaterialSettings, PlushOptions };
