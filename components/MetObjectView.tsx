"use client";
import { useEffect, useState } from "react";
import type { MetLite } from "@/lib/met";
import { zoneForGallery, floorLabel } from "@/lib/galleries";
import Viewer3D from "./Viewer3D";
import WorkActions from "./WorkActions";
import BackButton from "./BackButton";

// For any Met object without a curated guide: show the Met's own facts.
export default function MetObjectView({ id }: { id: number }) {
  const [o, setO] = useState<MetLite | null>(null);
  const [err, setErr] = useState(false);
  useEffect(() => {
    fetch(`/api/met/object/${id}`)
      .then((r) => (r.ok ? r.json() : Promise.reject()))
      .then(setO)
      .catch(() => setErr(true));
  }, [id]);

  if (err) return <div className="page"><BackButton /><div className="empty">没能读取这件展品,稍后再试。</div></div>;
  if (!o) return <div className="page"><div className="empty">加载中…</div></div>;
  const zone = zoneForGallery(o.GalleryNumber);
  const isPainting = /paint/i.test(o.classification || o.objectName || "");
  return (
    <article>
      <div style={{ position: "relative" }}>
        <BackButton />
        {o.primaryImageSmall ? (
          <Viewer3D src={o.primaryImageSmall} alt={o.title} frame={isPainting ? "painting" : "object"} />
        ) : (
          <div className="hero"><div className="hero-empty">Met 开放数据里没有这件作品的图片。</div></div>
        )}
      </div>
      <div className="detail">
        <div className="badges">
          {o.GalleryNumber ? (
            <span className="badge gray">
              {zone ? `${floorLabel(zone.floor)} · ${zone.name} · ` : ""}{o.GalleryNumber} 展厅
            </span>
          ) : (
            <span className="badge gray">目前未展出</span>
          )}
          <span className="badge gray">暂无中文讲解</span>
        </div>
        <h1 style={{ fontSize: 22 }}>{o.title}</h1>
        <dl className="facts">
          {o.artistDisplayName && (<><dt>作者</dt><dd>{o.artistDisplayName}{o.artistDisplayBio ? ` (${o.artistDisplayBio})` : ""}</dd></>)}
          {(o.culture || o.dynasty || o.period) && (<><dt>文化</dt><dd>{[o.culture, o.dynasty, o.period].filter(Boolean).join(" · ")}</dd></>)}
          {o.objectDate && (<><dt>年代</dt><dd>{o.objectDate}</dd></>)}
          {o.medium && (<><dt>材质</dt><dd>{o.medium}</dd></>)}
          {o.dimensions && (<><dt>尺寸</dt><dd>{o.dimensions}</dd></>)}
          {o.department && (<><dt>部门</dt><dd>{o.department}</dd></>)}
        </dl>
        <WorkActions id={o.objectID} objectURL={o.objectURL} />
        <p className="note">这件不在 40 件精选里,所以只显示 Met 官方资料。看完觉得值得深入,告诉我,我再给它写一篇中文讲解。</p>
      </div>
    </article>
  );
}
