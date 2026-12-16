"use client";
import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { WorkGuide } from "@/data/types";
import { ROUTES } from "@/data/routes";
import { ALL_WORKS, CHINA_WORKS, WORKS_BY_ID } from "@/data/works";
import { fullSize, HERO_IDS, posOf, tintOf } from "@/lib/artmeta";
import { zoneForGallery, floorLabel } from "@/lib/galleries";
import { MUST_ROUTE } from "@/lib/route";
import { useIdSet } from "@/lib/store";
import { stopsOf } from "@/lib/tour";
import { shortTitle } from "@/lib/text";
import { presetWorks, type WorksFilter } from "@/lib/worksview";

const PICKS = HERO_IDS.map((id) => WORKS_BY_ID.get(id)).filter((w) => w !== undefined);
const inZones = (...ids: string[]) => ALL_WORKS.filter((w) => w.img && ids.includes(zoneForGallery(w.gallery)?.id ?? ""));
const ROWS: { title: string; works: WorkGuide[]; filter?: WorksFilter }[] = [
  { title: "中国文物", works: CHINA_WORKS, filter: "中国文物" },
  { title: "从梵高到莫奈", works: inZones("f2-euro19") },
  { title: "欧洲古典绘画", works: inZones("f2-europaint") },
  { title: "古埃及", works: inZones("f1-egypt", "f1-dendur"), filter: "古埃及" },
  { title: "古希腊与古罗马", works: inZones("f1-greek"), filter: "希腊罗马" },
];
// The picture that stands for each route.
const COVERS: Record<string, number> = { "china-history": 39666, "learn-to-look": 437881, "egypt-3000": 544442, "greek-roman": 248902 };
const minutes = (list: WorkGuide[]) => list.reduce((s, w) => s + w.minutes, 0);

// Days since 1970 in the visitor's own time zone; unknown while rendering on the server.
const today = () => {
  const d = new Date();
  return Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000);
};
const never = () => () => {};

// Sideways positions of the strips, so coming back from a work shows the same spot.
const offsets: Record<string, number> = {};
function Strip({ id, className, children }: { id: string; className: string; children: React.ReactNode }) {
  const el = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    if (el.current && offsets[id]) el.current.scrollLeft = offsets[id];
  }, [id]);
  return <div ref={el} className={className} onScroll={(e) => { offsets[id] = e.currentTarget.scrollLeft; }}>{children}</div>;
}

export default function Home() {
  const day = useSyncExternalStore(never, today, () => null);
  const visited = useIdSet("met.visited");
  const saved = useIdSet("met.saved");
  const seen = ALL_WORKS.filter((w) => visited.has(w.id)).length;
  const mine = ALL_WORKS.filter((w) => saved.has(w.id));
  const start = day == null ? 0 : day % PICKS.length;
  const picks = [...PICKS.slice(start), ...PICKS.slice(0, start)];

  return (
    <main className="home">
      <header className="home-head">
        <h1>今天看什么</h1>
        <p>{seen ? `已经看过 ${seen} 件,还有 ${ALL_WORKS.length - seen} 件等你` : `大都会里值得停下来的 ${ALL_WORKS.length} 件作品`}</p>
      </header>

      {day == null ? (
        <div className="picks"><div className="pick" /></div>
      ) : (
        <Strip id="picks" className="picks">
          {picks.map((w, i) => {
            const zone = zoneForGallery(w.gallery);
            return (
              <Link key={w.id} href={`/object/${w.id}`} className="pick" style={{ "--tint": tintOf(w.id) } as React.CSSProperties}>
                <Image src={fullSize(w.img)} alt="" fill loading={i === 0 ? "eager" : "lazy"} sizes="(max-width: 560px) 130vw, 700px"
                  style={{ objectPosition: posOf(w.id), backgroundImage: `url(${w.img})`, backgroundPosition: posOf(w.id) }} />
                <span className="pick-text">
                  <strong>{shortTitle(w.title)}</strong>
                  <span>{w.tagline}</span>
                  <small>{zone && `${floorLabel(zone.floor)} `}{w.gallery} 展厅,看 {w.minutes} 分钟</small>
                </span>
              </Link>
            );
          })}
        </Strip>
      )}

      <section className="tours">
        <h2>跟着导游走</h2>
        {ROUTES.map((r) => {
          const stops = stopsOf(r);
          const cover = WORKS_BY_ID.get(COVERS[r.id]) ?? WORKS_BY_ID.get(stops.find((s) => s.workId)?.workId ?? 0);
          return (
            <Link key={r.id} href={`/tour/${r.id}`} style={{ background: tintOf(cover?.id ?? 0) }}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {cover?.img && <img src={cover.img} alt="" loading="lazy" style={{ objectPosition: posOf(cover.id) }} />}
              <span>
                <strong>{r.title}</strong>
                <small>{stops.length} 站,约 {r.minutes} 分钟</small>
              </span>
            </Link>
          );
        })}
      </section>

      <nav className="starts" aria-label="开始逛">
        <Link href="/map" className="start wide" style={{ background: tintOf(449537) }}>
          <strong>3D 博物馆</strong>
          <small>转动两层楼,点展区走进去</small>
          <Floors />
        </Link>
        <Link href="/works" className="start" style={{ background: tintOf(547802) }} onClick={() => presetWorks("全部", true)}>
          <strong>必看路线</strong>
          <small>{MUST_ROUTE.length} 件,约 {minutes(MUST_ROUTE)} 分钟</small>
        </Link>
        <Link href="/guide" className="start" style={{ background: tintOf(544227) }}>
          <strong>怎么看艺术</strong>
          <small>不懂也能看进去</small>
        </Link>
      </nav>

      {mine.length > 0 && <Row title="我的收藏" works={mine} onAll={() => presetWorks("收藏")} />}
      {ROWS.map((r) => (
        <Row key={r.title} title={r.title} works={r.works} onAll={r.filter && (() => presetWorks(r.filter!))} />
      ))}
    </main>
  );
}

function Row({ title, works, onAll }: { title: string; works: WorkGuide[]; onAll?: () => void }) {
  const visited = useIdSet("met.visited");
  return (
    <section className="row">
      <div className="row-head">
        <h2>{title}</h2>
        {onAll && <Link href="/works" onClick={onAll}>全部 {works.length} 件</Link>}
      </div>
      <Strip id={title} className="row-strip">
        {works.map((w) => (
          <Link key={w.id} href={`/object/${w.id}`}>
            {w.img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={w.img} alt="" loading="lazy" style={{ objectPosition: posOf(w.id), background: tintOf(w.id) }} />
            ) : (
              <i style={{ background: tintOf(w.id) }} />
            )}
            <strong>{shortTitle(w.title)}</strong>
            <small>{w.gallery} 展厅{visited.has(w.id) && ",已看"}</small>
          </Link>
        ))}
      </Strip>
    </section>
  );
}

// Two floors of rooms, seen at the same angle as the 3D map.
function Floors() {
  const rooms = [
    [0, 0, 30, 20, "#8a7358"], [32, 0, 22, 20, "#50565c"], [56, 0, 38, 36, "#5d8494"], [8, 22, 24, 17, "#4d9a6d"],
    [34, 22, 20, 30, "#b0713f"], [0, 41, 22, 24, "#5673a8"], [56, 38, 38, 27, "#b0614b"], [24, 54, 30, 11, "#50565c"],
  ] as const;
  return (
    <svg className="start-floors" viewBox="0 0 190 130" aria-hidden="true">
      {[58, 4].map((dy) => (
        <g key={dy} transform={`translate(62 ${dy}) matrix(1.08 0.3 -0.72 0.5 0 0)`}>
          {rooms.map(([x, y, w, h, c]) => <rect key={`${x}-${y}`} x={x} y={y} width={w} height={h} fill={c} stroke="rgb(255 255 255 / 0.35)" strokeWidth="0.8" />)}
        </g>
      ))}
    </svg>
  );
}
