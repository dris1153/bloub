import { Autocomplete } from "@base-ui/react/autocomplete";
import { Dialog } from "@base-ui/react/dialog";
import { navigate } from "astro:transitions/client";
import { SearchIcon } from "lucide-react";
import { useRef, useState } from "react";

import { DialogContent } from "@/components/ui/dialog";
import { useText } from "@/i18n";

import type { Chapter } from "./chapters";
import { matchChapters, searchUrl } from "./search-index";

function SearchDialog({ close }: { close: () => void }) {
  const t = useText();
  const input = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");

  return (
    <Dialog.Root
      open
      onOpenChange={(open) => {
        if (!open) {
          close();
        }
      }}
    >
      <DialogContent initialFocus={input} finalFocus={false}>
        <Dialog.Title className="sr-only">{t.search}</Dialog.Title>

        <div>
          <Autocomplete.Root
            inline
            open
            autoHighlight="always"
            keepHighlight
            value={query}
            onValueChange={setQuery}
            items={matchChapters(query)}
            filter={null}
          >
            <div className="flex items-center gap-2 border-b p-4 text-sm text-muted-foreground">
              <SearchIcon />
              <Autocomplete.Input
                ref={input}
                className="min-w-0 flex-1 text-foreground outline-none"
                aria-label={t.search}
                placeholder={t.search}
              />
            </div>

            <div className="max-h-[54dvh] overflow-auto p-2">
              <Autocomplete.List>
                {(id: Chapter) => {
                  const url = t.base + searchUrl(id, query);

                  return (
                    <Autocomplete.Item
                      className="flex cursor-pointer items-center justify-between gap-2 rounded-lg px-3 py-2 text-sm data-highlighted:bg-accent"
                      key={id}
                      value={id}
                      onClick={() => {
                        close();
                        void navigate(url);
                      }}
                    >
                      {t.chapter[id]}
                      <small className="min-w-0 truncate">{url}</small>
                    </Autocomplete.Item>
                  );
                }}
              </Autocomplete.List>

              <Autocomplete.Empty className="px-3 py-2 text-sm empty:hidden">
                {t.noResults}
              </Autocomplete.Empty>
            </div>
          </Autocomplete.Root>
        </div>
      </DialogContent>
    </Dialog.Root>
  );
}

export default SearchDialog;
