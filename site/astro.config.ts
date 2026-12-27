import { satteri } from "@astrojs/markdown-satteri";
import mdx from "@astrojs/mdx";
import react from "@astrojs/react";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";

const processor = satteri({
  mdastPlugins: [
    {
      name: "section-ids",

      heading(node, context) {
        const last = node.children.at(-1);
        const match = last?.type === "text" && last.value.match(/\s+\[#([\w-]+)\]$/);

        if (match) {
          context.setField(last, "value", last.value.slice(0, match.index));
          context.setField(node, "data", { hProperties: { id: match[1] } });
        }
      },
    },
  ],
});

export default defineConfig({
  i18n: { defaultLocale: "en", locales: ["en", "zh"] },
  integrations: [react(), mdx()],
  markdown: { processor },
  vite: { plugins: [tailwindcss()] },
});
