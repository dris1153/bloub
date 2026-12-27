import type { ActionDirection } from "@meowsora/bloub-react";
import { ChevronDownIcon } from "lucide-react";

import { useText } from "../i18n";

const directions = ["auto", "left", "right"] as const;

function Choice<T extends string | number>({
  label,
  disabled,
  suffix = "",
  options,
  labels,
  value,
  onChange,
}: {
  label: string;
  disabled?: boolean;
  suffix?: string;
  options: readonly T[];
  labels?: Record<T, string>;
  value: T;
  onChange: (option: T) => void;
}) {
  return (
    <label className="control-field">
      <span>{label}</span>

      <span className="relative flex items-center">
        <select
          className="h-10.5 w-full appearance-none rounded-lg border bg-muted pr-7 pl-2.5 text-[13px] font-normal text-foreground wide:h-8.5 in-[article]:bg-background"
          disabled={disabled}
          aria-label={label}
          value={value}
          onChange={(e) => onChange(options[e.currentTarget.selectedIndex]!)}
        >
          {options.map((id) => (
            <option key={id} value={id}>
              {labels?.[id] ?? id}
              {suffix}
            </option>
          ))}
        </select>
        <ChevronDownIcon className="pointer-events-none absolute right-2 text-muted-foreground" />
      </span>
    </label>
  );
}

function Direction({
  value,
  onChange,
  disabled = false,
}: {
  value: ActionDirection | undefined;
  onChange: (value: ActionDirection | undefined) => void;
  disabled?: boolean;
}) {
  const t = useText();

  return (
    <Choice
      label={t.direction}
      options={directions}
      labels={{ auto: disabled ? t.none : t.auto, left: t.left, right: t.right }}
      disabled={disabled}
      value={disabled ? "auto" : (value ?? "auto")}
      onChange={(side) => onChange(side === "auto" ? undefined : side)}
    />
  );
}

export { Choice, Direction };
