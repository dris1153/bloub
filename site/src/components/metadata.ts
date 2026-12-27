import type { Chapter } from "@/features/docs/chapters";

import type { en } from "../i18n/en";

type Page = "home" | "playground" | "404" | Chapter;

function metadata(page: Page, t: typeof en) {
  if (page === "home") {
    return { title: "Bloub · " + t.title, description: t.intro + " " + t.purpose };
  }

  if (page === "playground") {
    return { title: "Bloub · " + t.playground, description: t.pgIntro };
  }

  if (page === "404") {
    return { title: "404 · Bloub", description: t.missing };
  }

  return {
    title: t.chapter[page] + " · Bloub " + t.docs,
    description: "Bloub " + t.docs + " — " + t.chapter[page] + ". " + t.intro,
  };
}

export { metadata };
export type { Page };
