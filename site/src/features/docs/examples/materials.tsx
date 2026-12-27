import { DEFAULT_MATERIAL, MATERIALS } from "@meowsora/bloub-react";
import type { BloubBotProps, MaterialId } from "@meowsora/bloub-react";
import { useState } from "react";

import { Avatar } from "@/components/avatar";
import { SliderField } from "@/components/ui/slider";
import { SwitchField } from "@/components/ui/switch";
import { minSize } from "@/constants";
import { localized, useText } from "@/i18n";
import { presetMaterial } from "@/settings";
import { useTheme } from "@/theme";

import { Demo, DemoButton, ExampleCode, Toolbar } from "../demo";

const materialSize = 180;

function MaterialDemo() {
  const t = useText();
  const theme = useTheme();
  const [finish, setFinish] = useState<MaterialId>(DEFAULT_MATERIAL);
  const [size, setSize] = useState(materialSize);
  const [brush, setBrush] = useState(true);
  const [follow, setFollow] = useState(true);

  const options: BloubBotProps = {
    shape: "ghost",
    expression: "natural",
    color: "ink",
    theme,
    size,
    material: presetMaterial(finish, brush),
    follow,
  };

  return (
    <div className="my-6 min-w-0 text-sm leading-relaxed">
      <Demo
        preview={
          <div className="grid place-items-center" style={{ minHeight: materialSize }}>
            <Avatar {...options} />
          </div>
        }
      >
        <Toolbar role="group" aria-label={t.material}>
          {MATERIALS.map((id) => (
            <DemoButton key={id} aria-pressed={id === finish} onClick={() => setFinish(id)}>
              {id}
            </DemoButton>
          ))}
        </Toolbar>

        <SliderField
          label="size"
          display={size + " px"}
          min={minSize}
          max={materialSize}
          step={1}
          value={size}
          onValueChange={setSize}
        />

        <Toolbar className="gap-x-4">
          <SwitchField label={t.follow} checked={follow} onCheckedChange={setFollow} />
          <SwitchField
            label={t.brush}
            disabled={finish !== "plush"}
            checked={finish === "plush" && brush}
            onCheckedChange={setBrush}
          />
        </Toolbar>
      </Demo>

      <ExampleCode options={options} />
    </div>
  );
}

export default localized(MaterialDemo);
