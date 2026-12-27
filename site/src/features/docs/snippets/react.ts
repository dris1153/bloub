import { demoSize } from "@/constants";

const react = {
  component: `import { BloubBot } from "@meowsora/bloub-react";

export function AgentAvatar({ isThinking }: { isThinking: boolean }) {
  return (
    <BloubBot
      shape="cloud"
      size={128}
      state={isThinking ? "think" : "idle"}
    />
  );
}`,
  props: `import { BloubBot, type AvatarHandle } from "@meowsora/bloub-react";
import { useRef } from "react";

export function Assistant() {
  const bot = useRef<AvatarHandle>(null);

  function findAvatar() {
    bot.current?.canvas.scrollIntoView({ block: "center" });
  }

  return (
    <>
      <BloubBot
        ref={bot}
        className="agent-avatar"
        style={{ backgroundColor: "#eef2ff" }}
      />

      <button onClick={findAvatar}>Find avatar</button>
    </>
  );
}`,
  level: `import { BloubBot } from "@meowsora/bloub-react";

export const Speaker = ({ level }: { level?: number }) => (
  <BloubBot
    state="speak"
    level={level}
    size={96}
  />
);`,
  speech: `import { BloubBot } from "@meowsora/bloub-react";

const accents = [2.29, 3.94, 6.46];
const secondSentence = 3.12;

type ReplyProps = {
  time: number;
  level: number;
  ended: boolean;
};

export function Reply({ time, level, ended }: ReplyProps) {
  return (
    <BloubBot
      state="speak"
      expression={time < secondSentence ? "concern" : "smile"}
      level={level}
      speech={{ time, accents, ended }}
    />
  );
}`,
  controls: `import { BloubBot, type AvatarHandle } from "@meowsora/bloub-react";
import { useRef, useState } from "react";

export function Preview() {
  const bot = useRef<AvatarHandle>(null);
  const [paused, setPaused] = useState(false);

  return (
    <>
      <BloubBot
        ref={bot}
        state="think"
        paused={paused}
      />

      <button
        disabled={paused}
        onClick={() => bot.current?.play("wink")}
      >
        Wink
      </button>

      <button onClick={() => setPaused(!paused)}>
        {paused ? "Resume" : "Pause"}
      </button>

      <button
        onClick={() => {
          setPaused(false);
          bot.current?.replay();
        }}
      >
        Replay
      </button>
    </>
  );
}`,
  render: `import { BloubBot, type RenderStatus } from "@meowsora/bloub-react";
import { useState } from "react";

export function StatusAvatar() {
  const [status, setStatus] = useState<RenderStatus>();

  if (status === "unavailable" || status === "error") {
    return <span>Preview unavailable</span>;
  }

  return (
    <>
      <BloubBot
        size={80}
        onRenderStatus={(next) => setStatus(next)}
      />

      {status === "lost" && <span role="status">Recovering…</span>}
    </>
  );
}`,
  shapes: `import { BloubBot, type ShapeId } from "@meowsora/bloub-react";

export function Character({ id }: { id: ShapeId }) {
  return (
    <BloubBot
      shape={id}
      expression="smile"
    />
  );
}`,
  colors: `import { BloubBot, type Theme } from "@meowsora/bloub-react";

export function ThemedAvatar({ theme }: { theme: Theme }) {
  return (
    <div data-theme={theme}>
      <BloubBot
        shape="cloud"
        theme={theme}
        size={96}
      />
    </div>
  );
}`,
  custom: `import { BloubBot, type AvatarHandle } from "@meowsora/bloub-react";
import { useRef } from "react";

import { aurora, float, mellow, petal, shy } from "./character";

const material = aurora.with({ strength: 0.7 });

export function Petal() {
  const bot = useRef<AvatarHandle>(null);

  return (
    <>
      <BloubBot
        ref={bot}
        size={${demoSize}}
        shape={petal}
        expression={mellow}
        state={float}
        follow
        material={material}
      />

      <button onClick={() => bot.current?.play(shy, "left")}>
        Bow left
      </button>
    </>
  );
}`,
};

export { react };
