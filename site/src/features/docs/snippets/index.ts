import type { Examples } from "@/components/code";

import { coreSamples } from "../core-samples";
import { customizationSamples } from "../customization-samples";
import { react } from "./react";
import { solid } from "./solid";
import { svelte } from "./svelte";
import { vanilla } from "./vanilla";
import { vue } from "./vue";

const referenceSamples = { ...coreSamples, ...customizationSamples };
const character = (await import("../character.ts?raw")).default.trim();

type ComponentExamples = Omit<Examples, "vanilla">;

type SnippetName = keyof typeof referenceSamples | keyof typeof react | "definition";

function isReference(name: SnippetName): name is keyof typeof referenceSamples {
  return name in referenceSamples;
}

function snippet(name: SnippetName): string | Examples | ComponentExamples {
  if (isReference(name)) {
    return referenceSamples[name];
  }

  if (name === "definition") {
    return {
      vanilla: character
        .replace("  defineMaterial,\n", "")
        .replace(
          'bloub-react";',
          'bloub-core";\nimport { defineMaterial } from "@meowsora/bloub-core/player";',
        ),
      react: character,
      vue: character.replace("bloub-react", "bloub-vue"),
      svelte: character.replace("bloub-react", "bloub-svelte"),
      solid: character.replace("bloub-react", "bloub-solid"),
    };
  }

  const components = {
    react: react[name],
    vue: vue[name],
    svelte: svelte[name],
    solid: solid[name],
  };

  if (name === "component" || name === "props") {
    return components;
  }

  return { ...components, vanilla: vanilla[name] };
}

export { snippet };
export type { SnippetName };
