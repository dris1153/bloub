import { Switch } from "@base-ui/react/switch";
import type { ComponentProps } from "react";

function SwitchField({
  label,
  title,
  ...props
}: ComponentProps<typeof Switch.Root> & { label: string }) {
  return (
    <label className="control-field" title={title}>
      {label}

      <Switch.Root
        aria-label={label}
        nativeButton
        render={<button type="button" />}
        className="relative flex h-5 w-9 shrink-0 items-center rounded-full bg-input p-0.5 transition-colors after:absolute after:-inset-2 data-checked:bg-primary"
        {...props}
      >
        <Switch.Thumb className="block size-4 rounded-full bg-background shadow-sm transition-transform data-checked:translate-x-4" />
      </Switch.Root>
    </label>
  );
}

export { SwitchField };
