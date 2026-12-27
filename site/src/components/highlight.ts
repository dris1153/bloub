import { createHighlighterCoreSync } from "shiki/core";
import { createJavaScriptRegexEngine } from "shiki/engine/javascript";
import oneDarkPro from "shiki/themes/one-dark-pro.mjs";
import oneLight from "shiki/themes/one-light.mjs";

import { codeThemes } from "../constants";

const languages = {
  js: () => import("shiki/langs/javascript.mjs"),
  tsx: () => import("shiki/langs/tsx.mjs"),
  vue: () => import("shiki/langs/vue.mjs"),
  svelte: () => import("shiki/langs/svelte.mjs"),
};

type CodeLanguage = keyof typeof languages | "text";

const highlighter = createHighlighterCoreSync({
  langs: [],
  themes: [oneLight, oneDarkPro],
  engine: createJavaScriptRegexEngine(),
});

async function loadLanguage(lang: CodeLanguage) {
  if (lang !== "text") {
    await highlighter.loadLanguage(languages[lang]());
  }
}

function highlight(source: string, lang: CodeLanguage) {
  try {
    return highlighter.codeToHtml(source, {
      lang,
      themes: codeThemes,
      defaultColor: false,
    });
  } catch {
    return undefined;
  }
}

export { highlight, loadLanguage };
export type { CodeLanguage };
