import { Tabs } from "@base-ui/react/tabs";
import { cn } from "cn";
import { CheckIcon, CopyIcon } from "lucide-react";
import { useState, useEffect, useMemo, useSyncExternalStore } from "react";
import type { ReactNode } from "react";

import { localized, useText } from "../i18n";
import type { highlight, CodeLanguage } from "./highlight";
import { Javascript } from "./icons/javascript";
import { ReactLogo } from "./icons/react";
import { Solidjs } from "./icons/solidjs";
import { Svelte } from "./icons/svelte";
import { Vue } from "./icons/vue";
import { ActionButton } from "./ui/button";

const frameworks = [
  { id: "vanilla", label: "Vanilla", Icon: Javascript },
  { id: "react", label: "React", Icon: ReactLogo },
  { id: "vue", label: "Vue", Icon: Vue },
  { id: "svelte", label: "Svelte", Icon: Svelte },
  { id: "solid", label: "Solid", Icon: Solidjs },
] as const;

const components = frameworks.filter(({ id }) => id !== "vanilla");

type Framework = (typeof frameworks)[number]["id"];

type Examples = Record<Framework, string>;

type CodeProps = Partial<Record<Framework, ReactNode>> & {
  layout?: "article" | "hero" | "command";
  componentsOnly?: boolean;
};

const subscribers = new Set<() => void>();
let selected: Framework = "react";

function subscribe(notify: () => void) {
  subscribers.add(notify);
  return () => subscribers.delete(notify);
}

function selectFramework(value: Framework) {
  selected = value;
  for (const notify of subscribers) {
    notify();
  }
}

function language(id: Framework, source: string): CodeLanguage {
  if (id === "react" || id === "solid") {
    return "tsx";
  }
  return id !== "vanilla" && source.startsWith("<script") ? id : "js";
}

function LiveSource({ source, lang }: { source: string; lang: CodeLanguage }) {
  const [renderer, setRenderer] = useState<{ highlight: typeof highlight }>();

  useEffect(() => {
    void import("./highlight")
      .then(async (module) => {
        await module.loadLanguage(lang);
        setRenderer(module);
      })
      .catch(() => undefined);
  }, [lang]);

  const html = useMemo(() => renderer?.highlight(source, lang), [renderer, source, lang]);

  return html ? (
    <div dangerouslySetInnerHTML={{ __html: html }} />
  ) : (
    <pre tabIndex={0}>
      <code>{source}</code>
    </pre>
  );
}

function Source({ children, layout }: { children: ReactNode; layout?: CodeProps["layout"] }) {
  const t = useText();

  return (
    <div
      data-code-block=""
      className={layout ? undefined : "@container relative my-4 min-w-0 rounded-xl border bg-muted"}
    >
      <div
        className={cn(
          "font-mono [tab-size:2]",
          !layout && "mr-9",
          (layout === "hero" || layout === "command") &&
            "wrap-anywhere [&_pre]:whitespace-pre-wrap [&_pre]:text-balance",
          layout !== "hero" &&
            "max-h-[530px] overflow-auto p-4 text-[13px] leading-[1.75] sm:p-5 sm:text-sm sm:leading-[1.75]",
        )}
      >
        {children}
      </div>

      <ActionButton
        variant="ghost"
        size="icon-sm"
        data-copy=""
        aria-label={t.copy}
        title={t.copy}
        className={cn(
          "group/copy absolute text-muted-foreground hover:text-foreground",
          layout === "hero"
            ? "top-[calc(var(--toolbar)/2-14px)] right-[calc(var(--gutter)-8px)] hover:bg-transparent"
            : "top-2 right-2 bg-muted @max-[330px]:right-0.75",
        )}
      >
        <CopyIcon className="group-data-copied/copy:hidden" />
        <CheckIcon className="hidden group-data-copied/copy:block" />
        <span role="status" className="sr-only" />
      </ActionButton>
    </div>
  );
}

function Code({ layout = "article", componentsOnly = false, ...content }: CodeProps) {
  const t = useText();
  const hero = layout === "hero";
  const preference = useSyncExternalStore(
    subscribe,
    () => selected,
    () => "react" as const,
  );

  const available = componentsOnly ? components : frameworks;
  const framework = componentsOnly && preference === "vanilla" ? "react" : preference;

  return (
    <Tabs.Root
      className={cn(
        "@container relative min-w-0 text-left [&>[inert]]:hidden",
        hero ? "max-md:border-t" : "my-4 rounded-xl border bg-muted",
      )}
      value={framework}
      onValueChange={selectFramework}
    >
      <Tabs.List
        activateOnFocus
        aria-label={t.framework}
        className={cn(
          "flex gap-2 overflow-x-auto border-b pr-10 [scrollbar-width:none] @min-[290px]:gap-2.5 @min-[400px]:gap-3.5 @min-[476px]:gap-4.5",
          "@max-[344px]:*:flex-1 @max-[344px]:[&_span]:sr-only",
          hero
            ? "h-(--toolbar) border-foreground/12 pl-(--gutter) @min-[520px]:gap-5"
            : "h-11 pl-2.5 @min-[330px]:pl-4 @min-[476px]:pl-4.5",
        )}
      >
        {available.map(({ id, Icon, label }) => (
          <Tabs.Tab
            className={cn(
              "relative flex shrink-0 items-center justify-center gap-1 text-[11px] font-medium text-muted-foreground focus-visible:outline-hidden aria-selected:text-foreground",
              "hover:text-foreground",
              "[&_svg]:size-4 @min-[344px]:@max-[400px]:[&_svg]:size-3.5",
              "after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 aria-selected:after:bg-current",
              "focus-visible:after:h-1 focus-visible:after:rounded-t-xs focus-visible:after:bg-current",
              "@min-[330px]:text-xs @min-[400px]:gap-1.5 @min-[400px]:text-[13px]",
              hero && "@min-[450px]:text-sm",
            )}
            key={id}
            value={id}
            title={label}
          >
            <Icon aria-hidden="true" />
            <span>{label}</span>
          </Tabs.Tab>
        ))}
      </Tabs.List>

      {available.map(({ id }) => {
        const sample = content[id];

        return (
          <Tabs.Panel
            value={id}
            key={id}
            className={
              hero
                ? "box-content px-(--gutter) py-5 text-[13px] leading-relaxed md:py-6 2xl:py-8 2xl:leading-[1.75] @min-[460px]:text-[14px]"
                : undefined
            }
          >
            <Source layout={layout}>
              {typeof sample === "string" ? (
                <LiveSource
                  source={sample}
                  lang={layout === "command" ? "text" : language(id, sample)}
                />
              ) : (
                sample
              )}
            </Source>
          </Tabs.Panel>
        );
      })}
    </Tabs.Root>
  );
}

const CodeBlock = localized(Source);
const SnippetTabs = localized(Code);

export { Code, CodeBlock, SnippetTabs };
export type { Examples };
