"use client";
import { useCallback, useEffect, useRef, useState } from "react";
import recordings from "./audio.json";
import { printOf } from "./sentences";

export type SpeechState = "idle" | "loading" | "playing" | "paused" | "failed";
type Recording = { print: string; seconds: number; starts: number[] }; // starts: when each sentence begins

// The recording with this key, if there is one made from exactly this text. See tools/tts.
export function recordingOf(key: string, text: string | undefined): Recording | null {
  const r = (recordings as Record<string, Recording>)[key];
  return r && text && r.print === printOf(text) ? r : null;
}

let current: HTMLAudioElement | null = null; // only one voice at a time

// Plays a recorded text and tells which sentence is being spoken. A work's key is its id; for routes see lib/tour.ts.
export function useSpeech(w: { key: string; title: string; img?: string; text?: string }) {
  const rec = recordingOf(w.key, w.text);
  const audio = useRef<HTMLAudioElement | null>(null);
  const [state, setState] = useState<SpeechState>("idle");
  const [at, setAt] = useState(0);
  const src = rec ? `/audio/${w.key}.mp3?v=${rec.print}-${rec.seconds}` : null;

  useEffect(() => {
    if (!src || !rec) return;
    const a = new Audio();
    a.preload = "none"; // museum data plans: fetch only when someone presses play
    a.src = src;
    audio.current = a;
    const where = () => setAt(Math.max(0, rec.starts.findLastIndex((t) => t <= a.currentTime + 0.05)));
    const on: [string, () => void][] = [
      ["playing", () => setState("playing")],
      ["waiting", () => setState("loading")],
      ["pause", () => setState((s) => (a.ended || s === "failed" ? s : "paused"))],
      ["timeupdate", where],
      ["seeked", where],
      ["ended", () => { a.currentTime = 0; setState("idle"); setAt(0); }],
      ["error", () => setState("failed")],
    ];
    on.forEach(([k, f]) => a.addEventListener(k, f));
    return () => {
      on.forEach(([k, f]) => a.removeEventListener(k, f));
      a.pause();
      a.removeAttribute("src");
      a.load();
      audio.current = null;
    };
  }, [src, rec]);

  const start = useCallback(() => {
    const a = audio.current;
    if (!a) return;
    if (a.error) a.load(); // try again after a dropped connection
    if (current !== a) current?.pause();
    current = a;
    setState("loading");
    if ("mediaSession" in navigator) {
      navigator.mediaSession.metadata = new MediaMetadata({ title: w.title, artist: "大都会博物馆导览", artwork: w.img ? [{ src: w.img }] : [] });
    }
    a.play().catch((e: DOMException) => {
      if (e.name !== "AbortError") setState("failed");
    });
  }, [w.title, w.img]);

  const toggle = useCallback(() => {
    if (state === "playing" || state === "loading") audio.current?.pause();
    else start();
  }, [state, start]);

  const play = useCallback((sentence: number) => {
    if (!audio.current || !rec) return;
    audio.current.currentTime = rec.starts[sentence] ?? 0;
    start();
  }, [rec, start]);

  return { ready: !!rec, seconds: rec?.seconds ?? 0, state, at, toggle, play };
}
