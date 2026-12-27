import { Button } from "@base-ui/react/button";
import { cn } from "cn";

type ActionButtonProps = Omit<Button.Props, "className"> & {
  variant?: "default" | "ghost";
  size?: "sm" | "icon-sm";
  className?: string | undefined;
};

function ActionButton({
  variant = "default",
  size = "sm",
  className,
  ...props
}: ActionButtonProps) {
  return (
    <Button
      data-variant={variant}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-md border border-transparent font-medium whitespace-nowrap transition-all outline-none select-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none",
        variant === "ghost"
          ? "hover:bg-muted hover:text-foreground"
          : "bg-primary text-primary-foreground hover:bg-primary/80",
        size === "icon-sm"
          ? "size-7 [&_svg]:size-4"
          : "h-7 gap-1 px-2.5 text-[0.8rem] has-data-[icon=inline-start]:pl-1.5 [&_svg]:size-3.5",
        className,
      )}
      {...props}
    />
  );
}

export { ActionButton };
