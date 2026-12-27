import { ACTIONS, EXPRESSIONS, STATES } from "@meowsora/bloub-react";
import type { ActionId, ActionDirection } from "@meowsora/bloub-react";

import { Choice, Direction } from "@/components/choice";
import { SliderField } from "@/components/ui/slider";
import { SwitchField } from "@/components/ui/switch";
import { views } from "@/constants";
import { useText } from "@/i18n";
import { supportsFollow, supportsLevel } from "@/settings";
import type { Settings, Update } from "@/settings";

import { Appearance } from "./appearance";

interface Props {
  settings: Settings;
  update: Update;
  trigger: (action: ActionId) => void;
  previewVoice: () => void;
  disabled: string;
  side: ActionDirection | undefined;
  setSide: (value: ActionDirection | undefined) => void;
}

function Controls({ settings, update, trigger, previewVoice, disabled, side, setSide }: Props) {
  const t = useText();
  const { expression, state, view, level, follow } = settings;
  const canFollow = supportsFollow(state);

  return (
    <div className="@container min-h-0 divide-y overflow-auto overscroll-contain px-[19px] text-sm [scrollbar-width:thin] *:flex *:flex-col *:gap-2.5 *:py-3">
      <Appearance settings={settings} update={update} />

      <section className="[&_select]:min-w-[142px]">
        <Choice
          label={t.expression}
          options={EXPRESSIONS.map((e) => e.id)}
          labels={t.faceNames}
          value={expression}
          onChange={(id) => update({ expression: id })}
        />

        <Choice
          label={t.view}
          options={views}
          labels={t}
          value={view}
          onChange={(id) => update({ view: id })}
        />

        <SwitchField
          label={canFollow ? t.follow : t.followIdle}
          disabled={!canFollow}
          checked={canFollow && follow}
          onCheckedChange={(checked) => update({ follow: checked })}
        />

        <Choice
          label={t.state}
          options={STATES.map((s) => s.id)}
          labels={t.stateNames}
          value={state}
          onChange={(id) => update({ state: id, level: supportsLevel(id) ? level : undefined })}
        />

        {supportsLevel(state) && (
          <SliderField
            label={t.level}
            display={level?.toFixed(2) ?? "—"}
            value={level ?? 0}
            onValueChange={(value) => update({ level: value })}
          >
            <button
              className="ml-auto text-xs text-muted-foreground aria-pressed:text-foreground aria-pressed:underline"
              onClick={previewVoice}
              aria-pressed={level === undefined}
            >
              {t.auto}
            </button>

            <button
              className="text-xs text-muted-foreground aria-pressed:text-foreground aria-pressed:underline"
              onClick={() => update({ level: 0 })}
              aria-pressed={level === 0}
            >
              {t.mute}
            </button>
          </SliderField>
        )}
      </section>

      <section>
        <div className="control-field">
          {t.action}
          <Direction disabled={!!disabled} value={side} onChange={setSide} />
        </div>

        <div className="grid grid-cols-5 gap-1.5 @max-[264px]:grid-cols-2">
          {ACTIONS.map((a) => (
            <button
              type="button"
              className="h-10.5 rounded-lg border text-xs hover:bg-accent active:bg-foreground active:text-background wide:h-8.5"
              key={a.id}
              disabled={!!disabled}
              onClick={() => trigger(a.id)}
            >
              {t.actionNames[a.id]}
            </button>
          ))}
        </div>

        {disabled && <small>{disabled}</small>}
      </section>
    </div>
  );
}

export { Controls };
