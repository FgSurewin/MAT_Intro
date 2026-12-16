"use client";
import { useCallback, useEffect, useRef, useState } from "react";

type Props = { src: string; alt: string; frame?: "painting" | "object" };

const MAX = 22; // degrees

// A framed artwork that tilts in 3D: drag with a finger, or turn on motion to tilt the phone.
export default function Viewer3D({ src, alt, frame = "painting" }: Props) {
  const [rot, setRot] = useState({ x: 0, y: 0 });
  const [gyro, setGyro] = useState<"off" | "on" | "unsupported">("off");
  const [idle, setIdle] = useState(true);
  const [zoom, setZoom] = useState(false);
  const drag = useRef<{ px: number; py: number; rx: number; ry: number } | null>(null);
  const base = useRef<{ beta: number; gamma: number } | null>(null);

  const clamp = (v: number) => Math.max(-MAX, Math.min(MAX, v));

  const onDown = (e: React.PointerEvent) => {
    (e.target as Element).setPointerCapture?.(e.pointerId);
    drag.current = { px: e.clientX, py: e.clientY, rx: rot.x, ry: rot.y };
    setIdle(false);
  };
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current;
    if (!d) return;
    setRot({ x: clamp(d.rx - (e.clientY - d.py) / 5), y: clamp(d.ry + (e.clientX - d.px) / 5) });
  };
  const onUp = () => {
    drag.current = null;
  };

  const handleOrientation = useCallback((e: DeviceOrientationEvent) => {
    if (e.beta == null || e.gamma == null) return;
    if (!base.current) base.current = { beta: e.beta, gamma: e.gamma };
    setRot({ x: clamp((e.beta - base.current.beta) * 0.8), y: clamp((e.gamma - base.current.gamma) * 0.8) });
  }, []);

  useEffect(() => {
    if (gyro !== "on") return;
    window.addEventListener("deviceorientation", handleOrientation);
    return () => window.removeEventListener("deviceorientation", handleOrientation);
  }, [gyro, handleOrientation]);

  const toggleGyro = async () => {
    if (gyro === "on") {
      setGyro("off");
      setRot({ x: 0, y: 0 });
      return;
    }
    const DOE = (typeof window !== "undefined" ? window.DeviceOrientationEvent : undefined) as
      | (typeof DeviceOrientationEvent & { requestPermission?: () => Promise<string> })
      | undefined;
    if (!DOE) return setGyro("unsupported");
    try {
      if (typeof DOE.requestPermission === "function") {
        const r = await DOE.requestPermission(); // iOS asks the user
        if (r !== "granted") return setGyro("unsupported");
      }
      base.current = null;
      setIdle(false);
      setGyro("on");
    } catch {
      setGyro("unsupported");
    }
  };

  const shine = `radial-gradient(circle at ${50 + rot.y * 2}% ${50 - rot.x * 2}%, rgba(255,255,255,.28), rgba(255,255,255,0) 55%)`;

  return (
    <div className="v3d">
      <div
        className="v3d-stage"
        onPointerDown={onDown}
        onPointerMove={onMove}
        onPointerUp={onUp}
        onPointerCancel={onUp}
        onDoubleClick={() => setRot({ x: 0, y: 0 })}
      >
        <div
          className={`v3d-card ${frame} ${idle ? "idle" : ""}`}
          style={idle ? undefined : { transform: `rotateX(${rot.x}deg) rotateY(${rot.y}deg)` }}
        >
          <div className="v3d-depth" />
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={src} alt={alt} draggable={false} />
          <div className="v3d-shine" style={{ background: shine }} />
        </div>
      </div>
      <div className="v3d-bar">
        <button className={`btn small ${gyro === "on" ? "on" : ""}`} onClick={toggleGyro}>
          {gyro === "on" ? "体感 3D 已开" : gyro === "unsupported" ? "此设备不支持体感" : "开启体感 3D"}
        </button>
        <button className="btn small" onClick={() => setZoom(true)}>放大看细节</button>
      </div>
      {zoom && <ZoomView src={src} alt={alt} onClose={() => setZoom(false)} />}
    </div>
  );
}

// Counts quiet looking time, then says so. Nothing moves on by itself.
function Quiet({ seconds }: { seconds: number }) {
  const [left, setLeft] = useState(seconds);
  useEffect(() => {
    const end = Date.now() + seconds * 1000;
    const t = setInterval(() => {
      const s = Math.max(0, Math.ceil((end - Date.now()) / 1000));
      setLeft(s);
      if (!s) clearInterval(t);
    }, 250);
    return () => clearInterval(t);
  }, [seconds]);
  return (
    <div className="zoom-quiet">
      {left > 0 ? <span role="timer">{left}</span> : <p role="status">时间到。记住你的第一感觉,再回去看文字。</p>}
      <i style={{ animationDuration: `${seconds}s` }} />
    </div>
  );
}

// Full-screen pinch / drag zoom. With seconds it becomes a quiet look at the picture, with a countdown.
export function ZoomView({ src, preview, alt, onClose, seconds }: { src: string; preview?: string; alt: string; onClose: () => void; seconds?: number }) {
  const [t, setT] = useState({ s: 1, x: 0, y: 0 });
  const pts = useRef(new Map<number, { x: number; y: number }>());
  const start = useRef<{ s: number; x: number; y: number; dist: number; cx: number; cy: number } | null>(null);

  useEffect(() => {
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  const snapshot = () => {
    const p = [...pts.current.values()];
    const cx = p.reduce((a, b) => a + b.x, 0) / p.length;
    const cy = p.reduce((a, b) => a + b.y, 0) / p.length;
    const dist = p.length > 1 ? Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y) : 0;
    start.current = { s: t.s, x: t.x, y: t.y, dist, cx, cy };
  };

  return (
    <div
      className="zoom"
      onPointerDown={(e) => {
        (e.target as Element).setPointerCapture?.(e.pointerId);
        pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        snapshot();
      }}
      onPointerMove={(e) => {
        if (!pts.current.has(e.pointerId) || !start.current) return;
        pts.current.set(e.pointerId, { x: e.clientX, y: e.clientY });
        const p = [...pts.current.values()];
        const st = start.current;
        const cx = p.reduce((a, b) => a + b.x, 0) / p.length;
        const cy = p.reduce((a, b) => a + b.y, 0) / p.length;
        let s = st.s;
        if (p.length > 1 && st.dist > 0) {
          s = Math.max(1, Math.min(8, (st.s * Math.hypot(p[0].x - p[1].x, p[0].y - p[1].y)) / st.dist));
        }
        setT({ s, x: st.x + (cx - st.cx), y: st.y + (cy - st.cy) });
      }}
      onPointerUp={(e) => {
        pts.current.delete(e.pointerId);
        if (pts.current.size) snapshot();
        else start.current = null;
      }}
      onPointerCancel={(e) => pts.current.delete(e.pointerId)}
      onWheel={(e) => setT((v) => ({ ...v, s: Math.max(1, Math.min(8, v.s * (e.deltaY < 0 ? 1.15 : 0.87))) }))}
      onDoubleClick={() => setT((v) => (v.s > 1 ? { s: 1, x: 0, y: 0 } : { ...v, s: 2.5 }))}
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={src} alt={alt} draggable={false} style={{ backgroundImage: preview ? `url(${preview})` : undefined, transform: `translate(${t.x}px, ${t.y}px) scale(${t.s})` }} />
      <button className="zoom-close" onClick={onClose} onPointerDown={(e) => e.stopPropagation()}>✕</button>
      {seconds ? <Quiet seconds={seconds} /> : <div className="zoom-hint">双指缩放,拖动平移,双击放大或还原</div>}
    </div>
  );
}
