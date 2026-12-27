import type { AvatarHandle } from "@meowsora/bloub-react";
import { useMemo, useRef, useState } from "react";

import { Avatar } from "@/components/avatar";
import { SliderField } from "@/components/ui/slider";
import { demoSize } from "@/constants";
import { localized, useText } from "@/i18n";

import { aurora, float, mellow, petal, shy } from "../character";
import { Demo, DemoButton, Toolbar } from "../demo";

function CustomDemo() {
  const t = useText();
  const bot = useRef<AvatarHandle>(null);
  const [strength, setStrength] = useState(0.7);
  const material = useMemo(() => aurora.with({ strength }), [strength]);

  return (
    <div className="my-6 min-w-0 text-sm leading-relaxed">
      <Demo
        preview={
          <Avatar
            ref={bot}
            size={demoSize}
            shape={petal}
            expression={mellow}
            state={float}
            follow
            material={material}
          />
        }
      >
        <Toolbar>
          <DemoButton onClick={() => bot.current?.play(shy, "left")}>{t.leanLeft}</DemoButton>
          <DemoButton onClick={() => bot.current?.play(shy, "right")}>{t.leanRight}</DemoButton>
        </Toolbar>

        <SliderField
          label="strength"
          display={strength.toFixed(2)}
          value={strength}
          onValueChange={setStrength}
        />
      </Demo>
    </div>
  );
}

export default localized(CustomDemo);
