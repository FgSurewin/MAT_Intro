"use client";
import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import type { WorkGuide } from "@/data/types";
import { zoneForGallery, floorLabel } from "@/lib/galleries";
import { fullSize, posOf, tintOf } from "@/lib/artmeta";
import { useIdSet } from "@/lib/store";
import Viewer3D, { ZoomView } from "./Viewer3D";
import CloserLook from "./CloserLook";
import BackButton from "./BackButton";

const paras = (s: string) => s.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>);
const TABS = ["由来", "价值", "故事", "找一找", "氛围"] as const;
type Overlay = "look" | "3d" | "zoom";

export default function GuideView({ w }: { w: WorkGuide }) {
  const zone = zoneForGallery(w.gallery);
  const [tab, setTab] = useState<(typeof TABS)[number]>("由来");
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const visited = useIdSet("met.visited");
  const saved = useIdSet("met.saved");

  // Each overlay adds a history entry, so the phone's back gesture closes it instead of leaving the page.
  const open = (o: Overlay) => {
    window.history.pushState(null, "", `#${o}`);
    setOverlay(o);
  };
  const close = useCallback(() => window.history.back(), []);
  useEffect(() => {
    const onPop = () => setOverlay(null);
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  return (
    <article className="work" style={{ "--tint": tintOf(w.id) } as React.CSSProperties}>
      <BackButton />
      {w.img ? (
        <div className="work-hero">
          <Image src={fullSize(w.img)} alt={w.title} fill preload sizes="(max-width: 560px) 100vw, 560px" style={{ objectPosition: posOf(w.id), backgroundImage: `url(${w.img})`, backgroundPosition: posOf(w.id) }} />
          <div className="work-hero-shade" />
          <button className="work-hero-open" aria-label="放大看整幅作品" onClick={() => open("zoom")} />
          <div className="work-tools">
            <button className="pill glass" onClick={() => open("zoom")}>放大</button>
            <button className="pill glass" onClick={() => open("3d")}>3D</button>
          </div>
        </div>
      ) : (
        <div className="work-noimg">这件作品目前没有可用的图片,到现场看真迹吧。</div>
      )}

      <div className="work-body">
        <h1>{w.title}</h1>
        <div className="work-en">{w.titleEn}</div>
        <p className="work-tagline">{w.tagline}</p>
        <dl className="facts">
          <dt>位置</dt>
          <dd>{zone ? `${floorLabel(zone.floor)} ${zone.name},` : ""}{w.gallery} 展厅</dd>
          <dt>作者</dt>
          <dd>{w.artist}<span className="dim">({w.artistEn})</span></dd>
          <dt>年代</dt>
          <dd>{w.date}</dd>
          <dt>材质</dt>
          <dd>{w.medium}</dd>
        </dl>

        <div className="tabs" role="tablist" aria-label="讲解内容">
          {TABS.map((t) => (
            <button key={t} id={`tab-${t}`} role="tab" aria-selected={tab === t} aria-controls="work-panel" className={tab === t ? "on" : ""} onClick={() => setTab(t)}>{t}</button>
          ))}
        </div>
        <div id="work-panel" className="prose" role="tabpanel" aria-labelledby={`tab-${tab}`}>
          {tab === "由来" && paras(w.origin)}
          {tab === "价值" && paras(w.value)}
          {tab === "故事" && paras(w.story)}
          {tab === "找一找" && <ul className="finds">{w.lookFor.map((s, i) => <li key={i}>{s}</li>)}</ul>}
          {tab === "氛围" && <p className="feel">{w.feel}</p>}
        </div>

        <p className="note">
          {w.img ? "图片来自大都会艺术博物馆开放数据。" : ""}讲解为本 app 编写,仅供个人参考。
          <a href={`https://www.metmuseum.org/art/collection/search/${w.id}`} target="_blank" rel="noreferrer">在 Met 官网查看</a>
        </p>
      </div>

      <div className="dock">
        <button className="pill solid grow" onClick={() => open("look")}>走近看,约 {w.minutes} 分钟</button>
        <button className={`pill line ${saved.has(w.id) ? "on" : ""}`} aria-pressed={saved.has(w.id)} onClick={() => saved.toggle(w.id)}>{saved.has(w.id) ? "已收藏" : "收藏"}</button>
        <button className={`pill line ${visited.has(w.id) ? "on" : ""}`} aria-pressed={visited.has(w.id)} onClick={() => visited.toggle(w.id)}>{visited.has(w.id) ? "已看" : "看过"}</button>
      </div>

      {overlay === "look" && <CloserLook w={w} onClose={close} />}
      {overlay === "zoom" && <ZoomView src={fullSize(w.img)} preview={w.img} alt={w.title} onClose={close} />}
      {overlay === "3d" && (
        <div className="sheet3d">
          <button className="round" aria-label="关闭" onClick={close}>✕</button>
          <Viewer3D src={w.img} alt={w.title} frame={w.category === "绘画" ? "painting" : "object"} />
        </div>
      )}
    </article>
  );
}
