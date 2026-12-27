import type { AvatarOptions } from "@meowsora/bloub-react";
import { cn } from "cn";
import { ArrowUpRightIcon } from "lucide-react";
import type { ComponentProps, ReactNode } from "react";

import { avatarExamples } from "@/components/avatar-code";
import { Code } from "@/components/code";
import { useText } from "@/i18n";

function Demo({ preview, children }: { preview: ReactNode; children: ReactNode }) {
  return (
    <div className="flex min-h-[238px] flex-col items-center gap-3 rounded-2xl bg-muted p-3.5 min-[44rem]:flex-row min-[44rem]:gap-6 min-[44rem]:p-6">
      <div className="flex flex-1 flex-col items-center justify-center text-center">{preview}</div>

      <div className="grid w-full min-w-0 flex-[1.4] gap-3.5 max-[44rem]:max-w-[360px]">
        {children}
      </div>
    </div>
  );
}

function Toolbar({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      className={cn(
        "flex flex-wrap items-center gap-1.5 max-[44rem]:justify-center min-[44rem]:gap-2",
        className,
      )}
      {...props}
    />
  );
}

function DemoButton(props: ComponentProps<"button">) {
  return (
    <button
      className="inline-flex h-9.5 min-w-0 items-center justify-center gap-1.5 rounded-lg border bg-background px-2 text-[13px] text-foreground min-[44rem]:h-8.5 min-[44rem]:px-2.5 hover:bg-accent aria-pressed:border-foreground aria-pressed:bg-foreground aria-pressed:text-background"
      {...props}
    />
  );
}

function ExampleCode({ options }: { options: AvatarOptions }) {
  const t = useText();

  return (
    <>
      <a
        className="mt-3.5 ml-auto flex w-fit items-center gap-1.5 font-medium text-muted-foreground hover:text-foreground"
        href={t.base + "/playground/"}
      >
        {t.open}
        <ArrowUpRightIcon />
      </a>

      <Code {...avatarExamples(options)} />
    </>
  );
}

export { Demo, DemoButton, ExampleCode, Toolbar };
