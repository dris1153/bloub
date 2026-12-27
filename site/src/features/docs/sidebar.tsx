import { Dialog } from "@base-ui/react/dialog";
import { MenuIcon, SearchIcon } from "lucide-react";
import { lazy, Suspense, useState, useEffect, useRef } from "react";

import { DialogContent } from "@/components/ui/dialog";
import { localized, useText } from "@/i18n";

import { docUrl, groups } from "./chapters";
import type { Chapter } from "./chapters";

const SearchDialog = lazy(() => import("./search"));

function Navigation({ id, onClick }: { id: Chapter; onClick: () => void }) {
  const t = useText();
  const active = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    const link = active.current;
    const nav = link?.closest("nav");
    if (!link || !nav || !nav.clientHeight) {
      return;
    }
    const top = link.getBoundingClientRect().top - nav.getBoundingClientRect().top;
    if (top < 0 || top + link.offsetHeight > nav.clientHeight) {
      nav.scrollTop += top - (nav.clientHeight - link.offsetHeight) / 2;
    }
  }, [id]);

  return (
    <nav
      aria-label={t.nav}
      className="flex flex-col gap-5 overflow-auto pb-4 text-sm leading-relaxed [scrollbar-width:thin]"
    >
      {Object.entries(groups).map(([group, items]) => (
        <div key={group}>
          <strong className="mb-1 block px-2.5 py-1 font-medium">
            {t[group as keyof typeof groups]}
          </strong>

          {items.map((name) => (
            <a
              key={name}
              ref={name === id ? active : undefined}
              className="my-0.5 block rounded-lg px-2.5 py-1 text-muted-foreground hover:bg-accent hover:text-foreground aria-[current=page]:bg-accent aria-[current=page]:text-foreground"
              href={t.base + docUrl(name)}
              onClick={onClick}
              aria-current={name === id ? "page" : undefined}
            >
              {t.chapter[name]}
            </a>
          ))}
        </div>
      ))}
    </nav>
  );
}

function ChapterSidebar({ id }: { id: Chapter }) {
  const t = useText();
  const [search, show] = useState(false);
  const [menu, expand] = useState(false);

  useEffect(() => {
    function shortcut(e: KeyboardEvent) {
      if (
        e.isComposing ||
        (e.target instanceof HTMLElement &&
          e.target.closest("textarea,input,select,[contenteditable]"))
      ) {
        return;
      }

      if (e.key === "/" || ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === "k")) {
        e.preventDefault();
        expand(false);
        show(true);
      }
    }

    window.addEventListener("keydown", shortcut);
    return () => window.removeEventListener("keydown", shortcut);
  }, []);

  const nav = <Navigation id={id} onClick={() => expand(false)} />;

  return (
    <>
      <aside className="sticky top-(--header-height) z-10 mb-5 flex h-15 items-center justify-between self-start bg-background max-wide:[&>nav]:hidden wide:top-[calc(var(--header-height)+32px)] wide:h-auto wide:max-h-[calc(100dvh-var(--header-height)-64px)] wide:flex-col wide:items-stretch">
        <Dialog.Root open={menu} onOpenChange={expand}>
          <Dialog.Trigger
            className="flex h-11 items-center gap-2 text-sm wide:hidden"
            aria-label={t.nav}
          >
            <MenuIcon />
            {t.nav}
          </Dialog.Trigger>

          <DialogContent sheet initialFocus={false}>
            <Dialog.Title className="text-base font-medium">{t.nav}</Dialog.Title>
            {nav}
          </DialogContent>
        </Dialog.Root>

        <button
          className="flex items-center gap-2 rounded-[10px] border bg-muted px-2.5 py-1.75 text-[13px] text-muted-foreground hover:bg-accent hover:text-foreground wide:mb-5.5 wide:text-sm"
          onClick={() => show(true)}
        >
          <SearchIcon />
          {t.search}
          <kbd className="ml-auto hidden text-xs wide:block">/</kbd>
        </button>

        {nav}
      </aside>

      {search && (
        <Suspense>
          <SearchDialog close={() => show(false)} />
        </Suspense>
      )}
    </>
  );
}

const Sidebar = localized(ChapterSidebar);

export { Sidebar };
