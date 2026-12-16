"use client";
import Image from "next/image";
import { useEffect, useState } from "react";
import type { WorkGuide } from "@/data/types";
import { ART, fullSize, tintOf } from "@/lib/artmeta";
import { focusFor, hasFocus, splitStep, type Rect } from "@/lib/focus";
import { useIdSet } from "@/lib/store";

const WHOLE: Rect = [0, 0, 1, 1];

// Place an image of aspect r so that `rect` sits centred inside the visible area above the caption.
function place(rect: Rect, r: number, vw: number, vh: number) {
  const top = 76;
  const bottom = Math.max(250, vh * 0.3); // keep in step with --cap in .look
  const areaH = vh - top - bottom;
  const [x, y, w, h] = rect;
  // image size at scale 1: width = vw
  const iw = vw;
  const ih = vw / r;
  const s = Math.min(vw / (w * iw), areaH / (h * ih));
  let tx = vw / 2 - (x + w / 2) * iw * s;
  let ty = top + areaH / 2 - (y + h / 2) * ih * s;
  // never leave a gap at the side when the image is wide enough to cover it
  if (iw * s >= vw) tx = Math.min(0, Math.max(vw - iw * s, tx));
  if (rect !== WHOLE && ih * s >= vh - bottom) ty = Math.min(0, Math.max(vh - bottom - ih * s, ty));
  return { s, tx, ty };
}

export default function CloserLook({ w, onClose }: { w: WorkGuide; onClose: () => void }) {
  const [i, setI] = useState(0);
  const [size, setSize] = useState<{ vw: number; vh: number } | null>(null);
  const visited = useIdSet("met.visited");
  const n = w.howToSee.length;
  const last = i === n - 1;
  const meta = ART[w.id];
  const rect = focusFor(w.id, i, w.howToSee[i]);
  const { head, body } = splitStep(w.howToSee[i]);

  useEffect(() => {
    const measure = () => setSize({ vw: window.innerWidth, vh: window.innerHeight });
    measure();
    window.addEventListener("resize", measure);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("resize", measure);
      document.body.style.overflow = prev;
    };
  }, []);

  const next = () => setI((v) => Math.min(n - 1, v + 1));
  const back = () => setI((v) => Math.max(0, v - 1));

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
      if (e.key === "ArrowRight") setI((v) => Math.min(n - 1, v + 1));
      if (e.key === "ArrowLeft") setI((v) => Math.max(0, v - 1));
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [n, onClose]);

  const t = size && meta ? place(rect ?? WHOLE, meta.r, size.vw, size.vh) : null;

  return (
    <div className="look" role="dialog" aria-modal="true" aria-label={`走近看:${w.title}`} style={{ "--tint": tintOf(w.id) } as React.CSSProperties}>
      {w.img && size && t && meta ? (
        <div
          className="look-art"
          style={{
            width: size.vw,
            height: size.vw / meta.r,
            backgroundImage: `url(${w.img})`,
            transform: `translate(${t.tx}px, ${t.ty}px) scale(${t.s})`,
          }}
        >
          <Image src={fullSize(w.img)} alt={w.title} fill sizes={hasFocus(w.id) ? "1600px" : "100vw"} draggable={false} />
        </div>
      ) : null}
      <div className="look-shade" />

      <button className="look-tap left" aria-label="上一步" tabIndex={-1} onClick={back} />
      <button className="look-tap right" aria-label="下一步" tabIndex={-1} onClick={next} />

      <div className="look-top">
        <div className="look-bars" aria-hidden="true">
          {w.howToSee.map((_, k) => <i key={k} className={k <= i ? "on" : ""} />)}
        </div>
        <div className="look-head">
          <button className="round" aria-label="关闭" onClick={onClose}>✕</button>
          <span>{w.title}</span>
          {rect && w.img ? (
            <div className="look-mini" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={w.img} alt="" />
              <i style={{ left: `${rect[0] * 100}%`, top: `${rect[1] * 100}%`, width: `${rect[2] * 100}%`, height: `${rect[3] * 100}%` }} />
            </div>
          ) : null}
        </div>
      </div>

      <div className={`look-text ${w.img ? "" : "alone"}`} aria-live="polite">
        {head && <h2>{head}</h2>}
        <p>{body}</p>
        <div className="look-nav">
          {i > 0 ? <button className="plain" onClick={back}>上一步</button> : <span />}
          {last ? (
            <button className="pill solid" onClick={() => { if (!visited.has(w.id)) visited.toggle(w.id); onClose(); }}>看完了</button>
          ) : (
            <button className="pill solid" onClick={next}>下一步</button>
          )}
        </div>
      </div>
    </div>
  );
}
