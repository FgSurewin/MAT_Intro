"use client";
import { useState } from "react";
import { WORKS } from "@/data/works";
import WorkCard from "./WorkCard";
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

  let list = WORKS.map((w, i) => ({ w, n: i + 1 }));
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

  return (
    <div>
      <div className="actions" style={{ marginTop: 0 }}>
        <button className={`btn ${route ? "primary" : ""}`} onClick={() => setRoute(!route)}>
          {route ? "✓ 必看路线" : "按必看路线排序"}
        </button>
      </div>
      {!route && (
        <div className="chips">
          {FILTERS.map((x) => (
            <button key={x} className={`chip ${f === x ? "on" : ""}`} onClick={() => setF(x)}>
              {x}
            </button>
          ))}
        </div>
      )}
      <p className="note" style={{ marginTop: 4 }}>
        {route
          ? `从一层的丹铎神庙出发,再上二层,共 ${list.length} 件,观看约 ${total} 分钟(不含走路)。`
          : `${list.length} 件 · 建议观看约 ${total} 分钟`}
      </p>
      {list.length ? (
        <div className="list">
          {list.map(({ w, n }, i) => (
            <WorkCard key={w.id} w={w} index={route ? i + 1 : n} />
          ))}
        </div>
      ) : (
        <div className="empty">这里还没有作品。</div>
      )}
    </div>
  );
}
