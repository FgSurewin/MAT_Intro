"use client";
import { useCallback, useEffect, useState } from "react";
import type { WorkGuide } from "@/data/types";
import { zoneForGallery, floorLabel } from "@/lib/galleries";
import { fullSize, tintOf } from "@/lib/artmeta";
import { useIdSet } from "@/lib/store";
import Viewer3D, { ZoomView } from "./Viewer3D";
import CloserLook from "./CloserLook";
import BackButton from "./BackButton";
import WorkSections from "./WorkSections";
import PinnedArt from "./PinnedArt";
import Narration, { PlayIcon } from "./Narration";
import { useSpeech } from "@/lib/speech";

type Overlay = "feel" | "look" | "3d" | "zoom";

export default function GuideView({ w }: { w: WorkGuide }) {
  const zone = zoneForGallery(w.gallery);
  const [overlay, setOverlay] = useState<Overlay | null>(null);
  const visited = useIdSet("met.visited");
  const saved = useIdSet("met.saved");
  const speech = useSpeech({ key: String(w.id), title: w.title, img: w.img, text: w.script });
  const speaking = speech.state === "playing" || speech.state === "loading";

  // The action bar steps aside while reading on, and returns on scrolling back or at the end.
  const [dock, setDock] = useState(true);
  useEffect(() => {
    let last = window.scrollY;
    const onScroll = () => {
      const y = Math.max(0, window.scrollY);
      const end = y + window.innerHeight > document.documentElement.scrollHeight - 80;
      if (y < 60 || end) setDock(true);
      else if (Math.abs(y - last) < 6) return;
      else setDock(y < last);
      last = y;
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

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
    <article className={`work ${w.img ? "has-art" : ""}`} style={{ "--tint": tintOf(w.id) } as React.CSSProperties}>
      <BackButton />
      {w.img ? (
        <PinnedArt img={w.img} alt={w.title}>
          <div className="work-tools">
            <button className="pill glass only-big" onClick={() => open("3d")}>3D</button>
            <button className="pill glass" onClick={() => open("zoom")}>全屏</button>
          </div>
          {speech.ready && (
            <button className="round pin-play" aria-label={speaking ? "暂停讲解" : "播放讲解"} onClick={speech.toggle}><PlayIcon playing={speaking} /></button>
          )}
        </PinnedArt>
      ) : (
        <div className="work-noimg">这件作品目前没有可用的图片,到现场看真迹吧。</div>
      )}

      <div className="work-body">
        <h1>{w.title}</h1>
        <div className="work-en">{w.titleEn}</div>
        <p className="work-tagline">{w.tagline}</p>
        {w.appreciation && (
          <section className="first">
            <h2>先感受 30 秒</h2>
            <p>{w.appreciation.firstLook}</p>
            {w.img && <button className="pill solid" onClick={() => open("feel")}>只看画,开始 30 秒</button>}
          </section>
        )}
        {!!w.quick?.length && (
          <section className="quick" aria-label="30 秒速览">
            <h2>30 秒速览</h2>
            <ol>{w.quick.map((q, i) => <li key={i}>{q}</li>)}</ol>
          </section>
        )}
        {w.script && <Narration text={w.script} speech={speech} />}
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

        <WorkSections w={w} />

        <p className="note">
          {w.img ? "图片来自大都会艺术博物馆开放数据。" : ""}讲解为本 app 编写,仅供个人参考。
          <a href={`https://www.metmuseum.org/art/collection/search/${w.id}`} target="_blank" rel="noreferrer">在 Met 官网查看</a>
        </p>
      </div>

      <div className={`dock ${dock ? "" : "away"}`}>
        <button className="pill solid grow" onClick={() => open("look")}>走近看,约 {w.minutes} 分钟</button>
        <button className={`pill line ${saved.has(w.id) ? "on" : ""}`} aria-pressed={saved.has(w.id)} onClick={() => saved.toggle(w.id)}>{saved.has(w.id) ? "已收藏" : "收藏"}</button>
        <button className={`pill line ${visited.has(w.id) ? "on" : ""}`} aria-pressed={visited.has(w.id)} onClick={() => visited.toggle(w.id)}>{visited.has(w.id) ? "已看" : "看过"}</button>
      </div>

      {overlay === "look" && <CloserLook w={w} onClose={close} />}
      {overlay === "feel" && <ZoomView src={fullSize(w.img)} preview={w.img} alt={w.title} onClose={close} seconds={30} />}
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
