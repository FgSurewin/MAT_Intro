"use client";
import { useState } from "react";
import { WORKS } from "@/data/works";
import WorkTile, { tileRatio } from "./WorkTile";
import { zoneForGallery } from "@/lib/galleries";
import { useIdSet } from "@/lib/store";

const FILTERS = ["全部", "必看", "一层", "二层", "绘画", "雕塑", "古代文物", "建筑与空间", "武器与盔甲", "收藏", "未看"] as const;
type F = (typeof FILTERS)[number];

// A walking order through the must-see works: floor 1 north→south, then floor 2.
const ROUTE_ORDER = ["f1-dendur", "f1-egypt", "f1-arms", "f1-american", "f1-medieval", "f1-eurosculpt", "f1-greek", "f1-rock", "f2-asian", "f2-american", "f2-europaint", "f2-euro19", "f2-modern", "f2-islamic"];

export default function WorksList() {
  const [f, setF] = useState<F>("全部");
  const [route, setRoute] = useState(false);
  const saved = useIdSet("met.saved");
  const visited = useIdSet("met.visited");

  let list = WORKS.map((w) => ({ w }));
  if (route) {
    list = list
      .filter(({ w }) => w.mustSee)
      .sort((a, b) => ROUTE_ORDER.indexOf(zoneForGallery(a.w.gallery)?.id ?? "") - ROUTE_ORDER.indexOf(zoneForGallery(b.w.gallery)?.id ?? ""));
  } else {
    list = list.filter(({ w }) => {
      const z = zoneForGallery(w.gallery);
      switch (f) {
        case "全部": return true;
        case "必看": return w.mustSee;
        case "一层": return z?.floor === 1;
        case "二层": return z?.floor === 2;
        case "收藏": return saved.has(w.id);
        case "未看": return !visited.has(w.id);
        default: return w.category === f;
      }
    });
  }
  const total = list.reduce((s, { w }) => s + w.minutes, 0);

  // Two flush columns, each new work going to the shorter one.
  const cols: (typeof list)[] = [[], []];
  const h = [0, 0];
  list.forEach((x) => {
    const c = h[0] <= h[1] ? 0 : 1;
    cols[c].push(x);
    h[c] += 1 / tileRatio(x.w.id);
  });

  return (
    <div>
      <div className="wall-bar">
        <button className={route ? "on" : ""} aria-pressed={route} onClick={() => setRoute(!route)}>必看路线</button>
        {FILTERS.map((x) => (
          <button key={x} className={!route && f === x ? "on" : ""} aria-pressed={!route && f === x} onClick={() => { setRoute(false); setF(x); }}>
            {x}
          </button>
        ))}
      </div>
      <p className="wall-sum">
        {route
          ? `从一层丹铎神庙出发,再上二层,共 ${list.length} 件,约 ${total} 分钟,不含走路。`
          : `${list.length} 件,全部看完约 ${total} 分钟`}
      </p>
      {!list.length ? (
        <div className="empty">{f === "收藏" ? "还没有收藏。在讲解页点“收藏”,就会出现在这里。" : "这里没有作品了,换个分类看看。"}</div>
      ) : route ? (
        <div className="route">{list.map(({ w }, i) => <WorkTile key={w.id} w={w} step={i + 1} />)}</div>
      ) : (
        <div className="wall">
          {cols.map((c, k) => (
            <div key={k}>{c.map(({ w }) => <WorkTile key={w.id} w={w} />)}</div>
          ))}
        </div>
      )}
    </div>
  );
}
