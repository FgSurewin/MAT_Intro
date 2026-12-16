"use client";
import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { fullSize } from "@/lib/artmeta";

const MAX = 6;
type View = { s: number; x: number; y: number };

// The picture stays at the top of the work page while the text scrolls under it.
// Two fingers zoom in place, one finger moves the zoomed picture, a double tap zooms in or resets.
// At normal size one finger still scrolls the page.
export default function PinnedArt({ img, alt, children }: { img: string; alt: string; children: React.ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const pane = useRef<HTMLDivElement>(null);
  const art = useRef<HTMLDivElement>(null);
  const view = useRef<View>({ s: 1, x: 0, y: 0 });
  const [zoomed, setZoomed] = useState(false);
  const [small, setSmall] = useState(false);
  const [sharp, setSharp] = useState(false); // load the large file only once someone zooms

  // Shrink from the opening size to the reading size during the first bit of scrolling.
  useEffect(() => {
    const el = box.current!;
    const read = () => {
      const room = -parseFloat(getComputedStyle(el).top) || 1;
      const gone = Math.max(0, Math.min(room, window.scrollY));
      el.style.setProperty("--gone", `${gone}px`);
      setSmall(gone > room * 0.6);
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    window.addEventListener("resize", read);
    return () => {
      window.removeEventListener("scroll", read);
      window.removeEventListener("resize", read);
    };
  }, []);

  const apply = (v: View, smooth = false) => {
    const b = pane.current!.getBoundingClientRect();
    const s = Math.max(1, Math.min(MAX, v.s));
    const mx = (b.width * (s - 1)) / 2;
    const my = (b.height * (s - 1)) / 2;
    view.current = { s, x: Math.max(-mx, Math.min(mx, v.x)), y: Math.max(-my, Math.min(my, v.y)) };
    art.current!.style.transition = smooth ? "transform .25s" : "none";
    art.current!.style.transform = `translate(${view.current.x}px, ${view.current.y}px) scale(${s})`;
    setZoomed(s > 1.02);
    if (s > 1.02) setSharp(true);
  };

  // Zoom so that the point under the fingers stays under them.
  const around = (from: View, s: number, cx: number, cy: number, nx = cx, ny = cy) => {
    const b = pane.current!.getBoundingClientRect();
    const ox = b.left + b.width / 2;
    const oy = b.top + b.height / 2;
    const k = Math.max(1, Math.min(MAX, s)) / from.s;
    return { s: from.s * k, x: nx - ox - (cx - ox - from.x) * k, y: ny - oy - (cy - oy - from.y) * k };
  };

  const pts = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ v: View; cx: number; cy: number; dist: number } | null>(null);
  const tap = useRef({ t: 0, x: 0, y: 0, moved: false });

  const middle = () => {
    const p = [...pts.current.values()];
    return {
      cx: p.reduce((a, b) => a + b.x, 0) / p.length,
      cy: p.reduce((a, b) => a + b.y, 0) / p.length,
      dist: p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0,
    };
  };
  const grab = () => {
    start.current = pts.current.size ? { v: view.current, ...middle() } : null;
  };

  const onDown = (e: React.PointerEvent) => {
    if ((e.target as Element).closest("button")) return;
    if (pts.current.size === 0) tap.current.moved = false;
    else tap.current.moved = true;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (view.current.s > 1 || pts.current.size > 1) pane.current!.setPointerCapture(e.pointerId);
    grab();
  };
  const onMove = (e: React.PointerEvent) => {
    if (!pts.current.has(e.pointerId) || !start.current) return;
    pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
    const st = start.current;
    const m = middle();
    if (Math.hypot(m.cx - st.cx, m.cy - st.cy) > 8) tap.current.moved = true;
    if (pts.current.size === 1 && st.v.s <= 1) return; // the page scrolls instead
    apply(around(st.v, st.dist ? (st.v.s * m.dist) / st.dist : st.v.s, st.cx, st.cy, m.cx, m.cy));
  };
  const onUp = (e: React.PointerEvent) => {
    if (!pts.current.delete(e.pointerId)) return;
    grab();
    if (pts.current.size || tap.current.moved || e.type !== "pointerup") return;
    const now = performance.now();
    const again = now - tap.current.t < 320 && Math.hypot(e.clientX - tap.current.x, e.clientY - tap.current.y) < 40;
    tap.current = { t: again ? 0 : now, x: e.clientX, y: e.clientY, moved: false };
    if (again) apply(view.current.s > 1 ? { s: 1, x: 0, y: 0 } : around(view.current, 2.5, e.clientX, e.clientY), true);
  };

  return (
    <div ref={box} className={`pin ${zoomed ? "zoomed" : ""} ${small ? "small" : ""}`}>
      <div ref={pane} className="pin-pane" onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onUp} onPointerCancel={onUp}>
        {/* A soft copy fills the space beside the picture, so the whole work can always be shown. */}
        <div className="pin-back" style={{ backgroundImage: `url(${img})` }} />
        <div ref={art} className="pin-art">
          <Image src={fullSize(img)} alt={alt} fill preload draggable={false} sizes={sharp ? "(max-width: 560px) 300vw, 1920px" : "(max-width: 560px) 100vw, 560px"} style={{ backgroundImage: `url(${img})` }} />
        </div>
        {zoomed && <button className="pill glass pin-reset" onClick={() => apply({ s: 1, x: 0, y: 0 }, true)}>还原</button>}
        {children}
      </div>
    </div>
  );
}
