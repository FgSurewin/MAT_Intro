"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ZONES, zoneForGallery } from "@/lib/galleries";
import { ALL_WORKS } from "@/data/works";
import { ART, posOf, tintOf } from "@/lib/artmeta";
import { MUST_ROUTE } from "@/lib/route";
import { shortTitle } from "@/lib/text";
import { useIdSet } from "@/lib/store";
import { Museum, type FloorView } from "@/lib/museum3d";
import { ROOM_SHORT } from "./MapView";

const FLOORS: { v: FloorView; label: string }[] = [{ v: 0, label: "全馆" }, { v: 1, label: "一层" }, { v: 2, label: "二层" }];
const worksIn = (zone: string) => ALL_WORKS.filter((w) => zoneForGallery(w.gallery)?.id === zone);

// Where the visitor was, so coming back from a work returns to the same room.
let place: { floor: FloorView; sel: string | null } = { floor: 0, sel: null };

export default function Museum3D({ onFlat }: { onFlat: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const labels = useRef<HTMLDivElement>(null);
  const museum = useRef<Museum | null>(null);
  const selRef = useRef<string | null>(null);
  const [floor, setFloor] = useState<FloorView>(place.floor);
  const [sel, setSel] = useState<string | null>(place.sel);
  const [route, setRoute] = useState(false);
  const visited = useIdSet("met.visited");
  const router = useRouter();
  const go = useRef(router);
  go.current = router;
  selRef.current = sel;
  useEffect(() => {
    place = { floor, sel };
  }, [floor, sel]);

  useEffect(() => {
    if (!canvas.current || !labels.current) return;
    let m: Museum;
    try {
      m = new Museum(
        canvas.current,
        ZONES,
        ALL_WORKS.flatMap((w) => {
          const zone = zoneForGallery(w.gallery)?.id;
          return zone ? [{ id: w.id, title: shortTitle(w.title), zone, img: w.img, ratio: ART[w.id]?.r ?? 1, tint: tintOf(w.id) }] : [];
        }),
        MUST_ROUTE.map((w) => w.id),
        [...labels.current.children].map((el) => ({ el: el as HTMLElement, zone: (el as HTMLElement).dataset.zone! })),
        (p) => {
          if (!p) return setSel(null);
          if (p.work && selRef.current === p.zone) return go.current.push(`/object/${p.work}`);
          setFloor(ZONES.find((z) => z.id === p.zone)!.floor);
          setSel(p.zone);
        },
      );
    } catch {
      onFlat(); // no WebGL on this device
      return;
    }
    museum.current = m;
    return () => {
      m.dispose();
      museum.current = null;
    };
  }, [onFlat]);

  useEffect(() => museum.current?.setFloor(floor), [floor]);
  useEffect(() => museum.current?.setSelected(sel), [sel]);
  useEffect(() => museum.current?.setRoute(route), [route]);
  useEffect(() => museum.current?.setVisited(visited.ids), [visited.ids]);

  const zone = ZONES.find((z) => z.id === sel);
  const works = zone ? worksIn(zone.id) : [];
  const seen = ALL_WORKS.filter((w) => visited.has(w.id)).length;
  const minutes = MUST_ROUTE.reduce((s, w) => s + w.minutes, 0);

  return (
    <div className="m3d">
      <canvas ref={canvas} aria-label="大都会博物馆 3D 模型,可以拖动旋转、双指缩放" role="img" />
      <div className="m3d-labels" ref={labels} aria-hidden="true">
        {ZONES.map((z) => <span key={z.id} data-zone={z.id} onClick={() => { setFloor(z.floor); setSel(z.id); }}>{ROOM_SHORT[z.id] ?? z.name}</span>)}
      </div>

      <div className="m3d-top">
        <div className="switch">
          {FLOORS.map((f) => (
            <button key={f.v} aria-pressed={floor === f.v && !sel} className={floor === f.v ? "on" : ""} onClick={() => { setSel(null); setFloor(f.v); }}>{f.label}</button>
          ))}
        </div>
        <button className="pill glass" onClick={onFlat}>平面图</button>
      </div>

      <div className="m3d-card">
        {zone ? (
          <>
            <div className="m3d-row">
              <div>
                <h1>{zone.name}</h1>
                <p>{zone.ranges.map(([a, b]) => (a === b ? a : `${a}–${b}`)).join("、")}{zone.ranges.length > 0 && " 展厅"}</p>
              </div>
              <button className="round" aria-label="离开展区" onClick={() => setSel(null)}>✕</button>
            </div>
            {works.length ? (
              <div className="m3d-works">
                {works.map((w) => (
                  <Link key={w.id} href={`/object/${w.id}`} style={{ background: tintOf(w.id) }}>
                    {w.img && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={w.img} alt="" style={{ objectPosition: posOf(w.id) }} />
                    )}
                    <strong>{shortTitle(w.title)}</strong>
                    <small>{w.gallery} 展厅{visited.has(w.id) && ",已看"}</small>
                  </Link>
                ))}
              </div>
            ) : (
              <p>这个展区暂时没有精选讲解。</p>
            )}
          </>
        ) : (
          <div className="m3d-row">
            <div>
              <h1>{route ? "必看路线" : floor ? `${floor === 1 ? "一层" : "二层"},点展区走进去` : "点一个展区走进去"}</h1>
              <p>{route ? `${MUST_ROUTE.length} 件,约 ${minutes} 分钟,不含走路` : `已看 ${seen} 件,共 ${ALL_WORKS.length} 件。看过的会换上金框`}</p>
            </div>
            <button className={`pill ${route ? "solid" : "line"}`} aria-pressed={route} onClick={() => setRoute(!route)}>{route ? "收起路线" : "必看路线"}</button>
          </div>
        )}
      </div>
    </div>
  );
}
