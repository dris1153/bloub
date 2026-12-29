/** Built-in finishes in display order. */
const MATERIALS = ["flat", "plush", "sticker", "matrix"] as const;

type MaterialId = (typeof MATERIALS)[number];

export { MATERIALS };
export type { MaterialId };
