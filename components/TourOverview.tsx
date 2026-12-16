"use client";
import Link from "next/link";
import { useEffect } from "react";
import { ROUTES_BY_ID } from "@/data/routes";
import { WORKS_BY_ID } from "@/data/works";
import { posOf, tintOf } from "@/lib/artmeta";
import { useSpeech } from "@/lib/speech";
import { useIdSet } from "@/lib/store";
import { audioKey, opened, stopsOf } from "@/lib/tour";
import { shortTitle } from "@/lib/text";
import BackButton from "./BackButton";
import Narration from "./Narration";

export default function TourOverview({ id }: { id: string }) {
  const route = ROUTES_BY_ID.get(id)!;
  const stops = stopsOf(route);
  const done = useIdSet(`met.tour.${id}`);
  const speech = useSpeech({ key: audioKey(route, "intro"), title: route.title, text: route.intro });
  useEffect(() => { opened.route = id; }, [id]);
  const next = stops.find((s) => s.n > Math.max(0, ...done.ids)) ?? stops[0];
  const finished = done.ids.length > 0 && next === stops[0];
  const started = done.ids.length > 0 && !finished;

  return (
    <main className="page with-back tour">
      <BackButton />
      <h1 className="page-title">{route.title}</h1>
      <p className="page-sub">{route.subtitle}。{stops.length} 站,约 {route.minutes} 分钟。</p>
      <Narration text={route.intro} speech={speech} />

      <Link className="pill solid tour-start" href={`/tour/${id}/${next.n}`}>{finished ? "再走一遍" : started ? `继续,第 ${next.n} 站` : "出发"}</Link>
      {started && <p className="tour-left">走完 {done.ids.length} 站,还剩 {stops.length - done.ids.length} 站</p>}

      {route.chapters.map((c) => (
        <section key={c.title} className="tour-chapter">
          <h2>{c.title}</h2>
          {c.era && <p>{c.era}</p>}
          <ol>
            {stops.filter((s) => s.chapter === c).map((s) => {
              const w = s.workId ? WORKS_BY_ID.get(s.workId) : undefined;
              return (
                <li key={s.n} className={done.has(s.n) ? "done" : ""}>
                  <Link href={`/tour/${id}/${s.n}`}>
                    {w?.img ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={w.img} alt="" loading="lazy" style={{ objectPosition: posOf(w.id) }} />
                    ) : (
                      <i style={{ background: tintOf(s.workId ?? 0) }} />
                    )}
                    <span>
                      <strong>{w ? shortTitle(w.title) : s.place?.name}</strong>
                      <small>{s.skill ?? w?.date}</small>
                      <small>{w?.gallery ?? s.place?.gallery} 展厅{done.has(s.n) && ",走过了"}</small>
                    </span>
                  </Link>
                </li>
              );
            })}
          </ol>
        </section>
      ))}
    </main>
  );
}
