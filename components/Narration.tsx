"use client";
import { useState } from "react";
import { sentencesOf, type useSpeech } from "@/lib/speech";

type Speech = ReturnType<typeof useSpeech>;

export function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      {playing ? <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /> : <path d="M8 4.8v14.4L19.5 12z" />}
    </svg>
  );
}

// The spoken guide: a play button, and the words with the current sentence lit up.
export default function Narration({ text, speech }: { text: string; speech: Speech }) {
  const { state, at, toggle, play } = speech;
  const [shown, setShown] = useState(false);
  const active = state === "playing" || state === "paused";
  const open = shown || active;
  const seconds = Math.max(30, Math.round(text.length / 4.2 / 10) * 10);
  return (
    <div className="narr">
      <div className="narr-row">
        <button className="narr-play" aria-label={state === "playing" ? "暂停讲解" : "播放讲解"} onClick={toggle}><PlayIcon playing={state === "playing"} /></button>
        <div>
          <strong>{state === "playing" ? "正在讲解" : state === "paused" ? "已暂停" : "听导游讲"}</strong>
          <small>{state === "unavailable" ? "这台设备没有可用的中文语音,可以看文字" : active ? "点文字可以从那一句听起" : `约 ${seconds} 秒,边听边看`}</small>
        </div>
        {!active && <button className="plain" aria-expanded={open} onClick={() => setShown(!shown)}>{open ? "收起" : "看文字"}</button>}
      </div>
      {open && (
        <div className="narr-text">
          {sentencesOf(text).map((p, i) => (
            <p key={i}>{p.map(({ n, s }) => <span key={n} className={active && n === at ? "now" : ""} onClick={active ? () => play(n) : undefined}>{s}</span>)}</p>
          ))}
        </div>
      )}
    </div>
  );
}
