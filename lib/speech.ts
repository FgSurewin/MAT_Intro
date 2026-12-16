"use client";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";

export type SpeechState = "idle" | "playing" | "paused" | "unavailable";

// Paragraphs of sentences, numbered through the whole text.
export function sentencesOf(text: string) {
  let n = 0;
  return text.split(/\n\n+/).map((p) => (p.match(/[^。!?!?]+[。!?!?]*[”’」]*/gu) ?? [p]).map((s) => ({ n: n++, s })));
}

const chinese = () => {
  const all = window.speechSynthesis.getVoices();
  const zh = all.filter((v) => /^(zh|cmn)/i.test(v.lang));
  // Mandarin first, and a voice stored on the phone before one that needs the network.
  const cn = zh.filter((v) => /^(zh|cmn)[-_](Hans[-_])?CN/i.test(v.lang));
  const voice = cn.find((v) => v.localService) ?? cn[0] ?? zh[0];
  return { voice, missing: all.length > 0 && !voice }; // an empty list only means it has not loaded yet
};

// Reads text aloud with the voice built into the phone. One sentence at a time: long texts get cut
// off in some browsers, and pausing is unreliable, so pausing stops and remembers the sentence.
export function useSpeech(text: string | undefined) {
  const lines = useMemo(() => (text ? sentencesOf(text).flat().map((x) => x.s) : []), [text]);
  const [state, setState] = useState<SpeechState>("idle");
  const [at, setAt] = useState(0);
  const run = useRef(0); // a newer run makes callbacks of older sentences harmless
  const keep = useRef<SpeechSynthesisUtterance | null>(null); // some browsers drop the callbacks otherwise

  const stop = useCallback(() => {
    run.current++;
    const synth = window.speechSynthesis;
    if (synth && (synth.speaking || synth.pending)) synth.cancel();
  }, []);

  const play = useCallback((from: number) => {
    const synth = window.speechSynthesis;
    if (!synth || !lines.length || chinese().missing) return setState("unavailable");
    stop();
    const mine = run.current;
    const say = (i: number) => {
      if (mine !== run.current) return;
      if (i >= lines.length) {
        setAt(0);
        return setState("idle");
      }
      setAt(i);
      const u = new SpeechSynthesisUtterance(lines[i]);
      u.lang = "zh-CN";
      const { voice } = chinese();
      if (voice) u.voice = voice;
      u.rate = 0.95;
      u.onend = () => say(i + 1);
      u.onerror = () => {
        if (mine === run.current) setState("unavailable");
      };
      keep.current = u;
      synth.speak(u);
    };
    setState("playing");
    say(from);
  }, [lines, stop]);

  const toggle = useCallback(() => {
    if (state === "playing") {
      stop();
      setState("paused");
    } else play(state === "paused" ? at : 0);
  }, [state, at, play, stop]);

  useEffect(() => {
    window.speechSynthesis?.getVoices(); // starts loading the list
    window.addEventListener("pagehide", stop);
    return () => {
      window.removeEventListener("pagehide", stop);
      stop();
    };
  }, [stop]);

  return { state, at, toggle, play };
}
