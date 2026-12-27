import { Slider } from "@base-ui/react/slider";

type SliderFieldProps = Slider.Root.Props<number> & { label: string; display: string };

function SliderField({ label, display, children, ...props }: SliderFieldProps) {
  return (
    <div>
      <div className="control-field">
        {label}
        {children}
        <output className="control-note">{display}</output>
      </div>

      <Slider.Root min={0} max={1} step={0.01} thumbAlignment="edge" {...props}>
        <Slider.Control className="relative mt-1.25 flex h-5 w-full touch-none items-center select-none">
          <Slider.Track className="relative h-1 grow overflow-hidden rounded-full bg-input">
            <Slider.Indicator className="h-full bg-primary" />
          </Slider.Track>

          <Slider.Thumb
            aria-label={label}
            className="block size-3.5 rounded-full border border-ring bg-background shadow-xs transition-shadow after:absolute after:-inset-3 hover:ring-4 hover:ring-ring/15"
          />
        </Slider.Control>
      </Slider.Root>
    </div>
  );
}

export { SliderField };
