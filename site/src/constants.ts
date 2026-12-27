import type { ActionId, ExpressionId, ShapeId, View } from "@meowsora/bloub-react";

const minSize = 16;

const previewSize = 320;

const demoSize = 158;

const codeThemes = { light: "one-light", dark: "one-dark-pro" } as const;

const views: readonly View[] = ["auto", "center", "up", "side"];

const directional: readonly ActionId[] = ["glance", "peek", "shake"];

const galleryExpressions = {
  circle: "natural",
  triangle: "smile",
  diamond: "focus",
  squircle: "curious",
  capsule: "focus",
  hexagon: "smile",
  pebble: "unsure",
  cloud: "smile",
  droplet: "surprise",
  ghost: "unsure",
  spark: "smile",
  pentagon: "smile",
  octopus: "curious",
  flower: "smile",
} satisfies Record<ShapeId, ExpressionId>;

export { galleryExpressions, minSize, previewSize, demoSize, codeThemes, views, directional };
