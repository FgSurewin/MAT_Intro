"use client";
import { useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { ZONES, zoneForGallery, type Floor, type Zone } from "@/lib/galleries";
import { WORKS } from "@/data/works";
import WorkCard from "./WorkCard";
import { useIdSet } from "@/lib/store";

type Pin = { n: number; id: number; x: number; y: number; must: boolean; zone: Zone };

export default function MapView() {
  const [floor, setFloor] = useState<Floor>(2);
  const [sel, setSel] = useState<string | null>(null);
  const router = useRouter();
  const visited = useIdSet("met.visited");

  const pins = useMemo(() => {
    const byZone = new Map<string, { w: (typeof WORKS)[number]; n: number }[]>();
    WORKS.forEach((w, i) => {
      const z = zoneForGallery(w.gallery);
      if (!z) return;
      if (!byZone.has(z.id)) byZone.set(z.id, []);
      byZone.get(z.id)!.push({ w, n: i + 1 });
    });
    const out: Pin[] = [];
    for (const [zid, items] of byZone) {
      const z = ZONES.find((zz) => zz.id === zid)!;
      const [x, y, w, h] = z.rect;
      const cols = Math.max(1, Math.min(items.length, Math.floor((w - 8) / 17)));
      items.forEach(({ w: work, n }, k) => {
        const c = k % cols;
        const r = Math.floor(k / cols);
        out.push({ n, id: work.id, x: x + 12 + c * 17, y: y + 26 + r * 17, must: work.mustSee, zone: z });
      });
    }
    return out;
  }, []);

  const zones = ZONES.filter((z) => z.floor === floor);
  const floorPins = pins.filter((p) => p.zone.floor === floor);
  const selZone = ZONES.find((z) => z.id === sel);
  const selWorks = selZone ? WORKS.filter((w) => zoneForGallery(w.gallery)?.id === selZone.id) : [];
  const count = (f: Floor) => pins.filter((p) => p.zone.floor === f).length;

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div className="floor-switch">
          {([1, 2] as Floor[]).map((f) => (
            <button key={f} className={floor === f ? "on" : ""} onClick={() => { setFloor(f); setSel(null); }}>
              {f === 1 ? "一层" : "二层"} · {count(f)}
            </button>
          ))}
        </div>
        <span style={{ fontSize: 13, color: "var(--muted)" }}>
          已看 {visited.ids.length}/{WORKS.length}
        </span>
      </div>

      <div className="map-wrap">
        <svg viewBox="0 0 420 300" role="img" aria-label="楼层示意图">
          <text x="210" y="298" textAnchor="middle" style={{ fontSize: 8, fill: "#8b8174" }}>
            ▼ 第五大道 · 正门
          </text>
          <text x="417" y="8" textAnchor="end" style={{ fontSize: 7, fill: "#8b8174" }}>北 →</text>
          {zones.map((z) => {
            const [x, y, w, h] = z.rect;
            const cls = `zone ${sel && sel !== z.id ? "dim" : ""} ${sel === z.id ? "sel" : ""}`;
            return (
              <g key={z.id} className={cls} onClick={() => setSel(sel === z.id ? null : z.id)}>
                <rect x={x} y={y} width={w} height={h} rx={5} fill={z.color} />
                <text x={x + 5} y={y + 11}>{z.name.length > 11 ? z.name.slice(0, 11) + "…" : z.name}</text>
                {z.ranges.length > 0 && (
                  <text x={x + 5} y={y + h - 5} style={{ fontSize: 6.5, fill: "#8b8174" }}>
                    {z.ranges.map(([a, b]) => (a === b ? a : `${a}–${b}`)).join(", ")}
                  </text>
                )}
              </g>
            );
          })}
          {floorPins.map((p) => (
            <g key={p.id} className="pin" onClick={() => router.push(`/object/${p.id}`)}>
              <circle cx={p.x} cy={p.y} r={7} fill={visited.has(p.id) ? "#4d8a45" : p.must ? "#8a2a1f" : "#a98549"} />
              <text x={p.x} y={p.y + 2.5} textAnchor="middle">{p.n}</text>
            </g>
          ))}
        </svg>
        <div className="map-legend">
          <span><b style={{ color: "#8a2a1f" }}>●</b> 必看 <b style={{ color: "#a98549" }}>●</b> 精选 <b style={{ color: "#4d8a45" }}>●</b> 已看</span>
          <span>点展区看清单,点数字看讲解</span>
        </div>
      </div>

      {selZone ? (
        <div className="zone-panel">
          <h3>{selZone.name}</h3>
          <div className="page-sub">{selZone.en}</div>
          {selWorks.length ? (
            <div className="list">
              {selWorks.map((w) => (
                <WorkCard key={w.id} w={w} index={WORKS.indexOf(w) + 1} />
              ))}
            </div>
          ) : (
            <div className="note">这个展区暂时没有精选讲解,可以在“搜索”里按名字查找展品。</div>
          )}
        </div>
      ) : (
        <div className="zone-panel">
          <h3>{floor === 1 ? "一层" : "二层"}的精选</h3>
          <div className="list">
            {WORKS.filter((w) => zoneForGallery(w.gallery)?.floor === floor).map((w) => (
              <WorkCard key={w.id} w={w} index={WORKS.indexOf(w) + 1} />
            ))}
          </div>
        </div>
      )}

      <p className="note">
        这是按展厅编号画的示意图,只表示大致方位,不是官方地图。每件展品都标了展厅号,在馆内跟着展厅门口的数字走最准。展品偶尔会撤展或换位置,以现场为准。
      </p>
    </div>
  );
}
