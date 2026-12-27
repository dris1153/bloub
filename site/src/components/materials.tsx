import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { MATERIALS } from "@meowsora/bloub-react";
import type { MaterialId } from "@meowsora/bloub-react";
import { cn } from "cn";

import { useText } from "../i18n";

function Materials({
  value,
  onChange,
  tabs = false,
}: {
  value: MaterialId;
  onChange: (id: MaterialId) => void;
  tabs?: boolean;
}) {
  const t = useText();

  return (
    <RadioGroup<MaterialId>
      className={
        tabs
          ? "flex h-full gap-4 min-[24rem]:gap-5 wide:gap-7 xl:gap-8"
          : "mt-1.5 flex w-full rounded-[10px] bg-accent p-0.75"
      }
      value={value}
      aria-label={t.material}
      onValueChange={onChange}
    >
      {MATERIALS.map((m) => (
        <Radio.Root
          nativeButton
          render={<button type="button" />}
          value={m}
          key={m}
          className={cn(
            "relative inline-flex items-center justify-center min-w-0 font-medium text-muted-foreground hover:text-foreground aria-checked:text-foreground",
            tabs
              ? "h-full text-[13px] after:absolute after:inset-x-0 after:bottom-0 after:h-0.5 after:bg-transparent after:transition-colors aria-checked:after:bg-foreground sm:text-sm"
              : "h-9.5 flex-1 rounded-lg px-0.75 text-xs aria-checked:bg-popover aria-checked:shadow-xs wide:h-7.5",
          )}
        >
          {t.materialNames[m]}
        </Radio.Root>
      ))}
    </RadioGroup>
  );
}

export { Materials };
