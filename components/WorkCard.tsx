"use client";
import Link from "next/link";
import type { WorkGuide } from "@/data/types";
import { zoneForGallery, floorLabel } from "@/lib/galleries";
import { useIdSet } from "@/lib/store";

export default function WorkCard({ w, index }: { w: WorkGuide; index?: number }) {
  const zone = zoneForGallery(w.gallery);
  const visited = useIdSet("met.visited");
  const saved = useIdSet("met.saved");
  return (
    <Link href={`/object/${w.id}`} className="card">
      <div className="card-thumb">
        {w.img ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={w.img} alt={w.title} loading="lazy" />
        ) : (
          <span style={{ fontSize: 12, color: "#8b8174", padding: 6, textAlign: "center" }}>暂无图片</span>
        )}
      </div>
      <div className="card-body">
        <div className="card-title">
          {index != null ? `${index}. ` : ""}
          {w.title}
        </div>
        <div className="card-meta">
          {w.artist} · {w.date}
        </div>
        <div className="badges">
          <span className="badge gray">
            {zone ? floorLabel(zone.floor) : ""} {w.gallery} 展厅
          </span>
          {w.mustSee && <span className="badge">必看</span>}
          {visited.has(w.id) && <span className="badge green">已看</span>}
          {saved.has(w.id) && <span className="badge gray">♥ 收藏</span>}
        </div>
        <div className="card-tag">{w.tagline}</div>
      </div>
    </Link>
  );
}
