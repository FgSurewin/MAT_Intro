"use client";
import { useState } from "react";
import { ZONES, zoneForGallery, type Floor, type Zone } from "@/lib/galleries";
import { ALL_WORKS } from "@/data/works";
import { posOf, tintOf } from "@/lib/artmeta";
import WorkCard from "./WorkCard";
import { useIdSet } from "@/lib/store";

const inZone = (z: Zone) => ALL_WORKS.filter((w) => zoneForGallery(w.gallery)?.id === z.id);
// Room labels on the plan are small, so the long official names get a short form.
export const ROOM_SHORT: Record<string, string> = {
  "f1-hall": "大厅", "f1-american": "美国馆", "f1-eurosculpt": "欧洲雕塑", "f1-lehman": "雷曼收藏", "f1-greek": "希腊罗马",
  "f1-rock": "非洲 大洋洲 美洲", "f1-modern": "现当代艺术", "f1-egypt": "古埃及", "f2-balcony": "大厅 回廊", "f2-neareast": "古代 近东", "f2-europaint": "欧洲绘画",
  "f2-euro19": "十九世纪", "f2-cypriot": "塞浦 路斯", "f2-american": "美国馆", "f2-modern": "现当代艺术", "f2-music": "乐器版画",
};
// The picture that stands for a room; otherwise the room's first must-see.
const COVER: Record<string, number> = { "f2-asian": 42725, "f2-europaint": 437881, "f2-euro19": 436532, "f2-islamic": 449537, "f2-american": 11122, "f1-egypt": 544227, "f1-arms": 23939 };
const X0 = 5, Y0 = 12, W = 410, H = 276; // extent of the zones in lib/galleries

export default function MapView({ on3D }: { on3D: () => void }) {
  const [floor, setFloor] = useState<Floor>(2);
  const [sel, setSel] = useState<string | null>(null);
  const visited = useIdSet("met.visited");

  const zones = ZONES.filter((z) => z.floor === floor);
  const selZone = zones.find((z) => z.id === sel);
  const list = selZone ? inZone(selZone) : zones.flatMap(inZone);

  return (
    <div>
      <div className="map-head">
        <h1 className="page-title">{floor === 1 ? "一层" : "二层"}地图</h1>
        <button className="pill line" onClick={on3D}>3D</button>
        <div className="switch">
          {([1, 2] as Floor[]).map((f) => (
            <button key={f} aria-pressed={floor === f} className={floor === f ? "on" : ""} onClick={() => { setFloor(f); setSel(null); }}>
              {f === 1 ? "一层" : "二层"}
            </button>
          ))}
        </div>
      </div>

      <div className="plan">
        {zones.map((z) => {
          const works = inZone(z);
          const cover = works.find((w) => w.id === COVER[z.id]) ?? works.find((w) => w.img && w.mustSee) ?? works.find((w) => w.img);
          const [x, y, w, h] = z.rect;
          const left = works.filter((k) => !visited.has(k.id)).length;
          return (
            <button
              key={z.id}
              className={`room ${sel === z.id ? "sel" : ""} ${sel && sel !== z.id ? "dim" : ""} ${w < 60 ? "narrow" : ""}`}
              aria-pressed={sel === z.id}
              aria-label={`${z.name},${works.length} 件精选,${left} 件还没看`}
              style={{
                left: `${((x - X0) / W) * 100}%`, top: `${((y - Y0) / H) * 100}%`, width: `${(w / W) * 100}%`, height: `${(h / H) * 100}%`,
                background: cover ? tintOf(cover.id) : undefined,
              }}
              onClick={() => setSel(sel === z.id ? null : z.id)}
            >
              {cover && (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={cover.img} alt="" style={{ objectPosition: posOf(cover.id) }} />
              )}
              <span>{ROOM_SHORT[z.id] ?? z.name}</span>
              {works.length > 0 && <b>{left || "✓"}</b>}
            </button>
          );
        })}
      </div>
      <p className="plan-note">
        下方是第五大道正门,右边是北。数字是还没看的件数,全馆已看 {ALL_WORKS.filter((w) => visited.has(w.id)).length} 件,共 {ALL_WORKS.length} 件。
      </p>

      <h2 className="sub">{selZone ? selZone.name : `${floor === 1 ? "一层" : "二层"}的精选`}</h2>
      {selZone && selZone.ranges.length > 0 && (
        <p className="sub-note">{selZone.ranges.map(([a, b]) => (a === b ? a : `${a}–${b}`)).join("、")} 展厅</p>
      )}
      {list.length ? (
        <div className="list">{list.map((w) => <WorkCard key={w.id} w={w} />)}</div>
      ) : (
        <p className="sub-note">这个展区暂时没有精选讲解,可以在“搜索”里按名字查找展品。</p>
      )}

      <p className="note">
        这是按展厅编号画的示意图,只表示大致方位,不是官方地图。在馆内跟着展厅门口的数字走最准。展品偶尔会撤展或换位置,以现场为准。
      </p>
    </div>
  );
}
