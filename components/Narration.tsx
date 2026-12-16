"use client";
import { useState } from "react";
import { sentencesOf } from "@/lib/sentences";
import type { useSpeech } from "@/lib/speech";

type Speech = ReturnType<typeof useSpeech>;

export function PlayIcon({ playing }: { playing: boolean }) {
  return (
    <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true">
      {playing ? <path d="M7 5h3.6v14H7zM13.4 5H17v14h-3.6z" /> : <path d="M8 4.8v14.4L19.5 12z" />}
    </svg>
  );
}

// The spoken guide: a play button, and the words with the current sentence lit up.
// full: the words are always shown. labels: a heading for some of the paragraphs.
export default function Narration({ text, speech, full = false, labels }: { text: string; speech: Speech; full?: boolean; labels?: (string | undefined)[] }) {
  const { ready, seconds, state, at, toggle, play } = speech;
  const [shown, setShown] = useState(false);
  const on = state === "playing" || state === "loading";
  const active = on || state === "paused";
  const open = full || shown || active;
  return (
    <div className={`narr ${full ? "full" : ""}`}>
      {(ready || !full) && <div className="narr-row">
        {ready && <button className="narr-play" aria-label={on ? "暂停讲解" : "播放讲解"} onClick={toggle}><PlayIcon playing={on} /></button>}
        <div>
          <strong>{state === "playing" ? "正在讲解" : state === "loading" ? "正在加载" : state === "paused" ? "已暂停" : ready ? "听导游讲" : "导游讲解词"}</strong>
          <small>{state === "failed" ? "没能加载声音,检查网络后再点一次" : active ? "点文字可以从那一句听起" : ready ? `约 ${Math.round(seconds / 5) * 5} 秒,边听边看` : "还没有录音,可以先看文字"}</small>
        </div>
        {!active && !full && <button className="plain" aria-expanded={open} onClick={() => setShown(!shown)}>{open ? "收起" : "看文字"}</button>}
      </div>}
      {open && (
        <div className="narr-text">
          {sentencesOf(text).map((p, i) => (
            <div key={i}>{labels?.[i] && <h2>{labels[i]}</h2>}<p>{p.map(({ n, s }) => <span key={n} className={active && n === at ? "now" : ""} onClick={active ? () => play(n) : undefined}>{s}</span>)}</p></div>
          ))}
        </div>
      )}
    </div>
  );
}
