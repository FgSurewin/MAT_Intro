"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ROUTES_BY_ID } from "@/data/routes";
import { WORKS_BY_ID } from "@/data/works";
import { tintOf } from "@/lib/artmeta";
import { floorLabel, zoneForGallery } from "@/lib/galleries";
import { useSpeech } from "@/lib/speech";
import { useIdSet } from "@/lib/store";
import { audioKey, opened, stopsOf, talkOf } from "@/lib/tour";
import { shortTitle } from "@/lib/text";
import BackButton from "./BackButton";
import Narration, { PlayIcon } from "./Narration";
import PinnedArt from "./PinnedArt";

const roomOf = (gallery: string) => {
  const zone = zoneForGallery(gallery);
  return `${zone ? `${floorLabel(zone.floor)},` : ""}${gallery} 展厅`;
};

export default function TourStop({ id, n }: { id: string; n: number }) {
  const router = useRouter();
  const route = ROUTES_BY_ID.get(id)!;
  const stops = stopsOf(route);
  const s = stops[n - 1];
  const after = stops[n];
  const w = s.workId ? WORKS_BY_ID.get(s.workId) : undefined;
  const w2 = after?.workId ? WORKS_BY_ID.get(after.workId) : undefined;
  const title = w?.title ?? s.place!.name;
  const talk = talkOf(s);
  const speech = useSpeech({ key: audioKey(route, n), title, img: w?.img, text: talk.text });
  const onward = s.bridge ?? (after ? undefined : route.outro);
  const onwardSpeech = useSpeech({ key: s.bridge ? audioKey(route, n, true) : audioKey(route, "outro"), title: after ? "去下一站" : route.title, text: onward });
  const speaking = speech.state === "playing" || speech.state === "loading";
  const done = useIdSet(`met.tour.${id}`);
  const visited = useIdSet("met.visited");

  // Replaces the address, so "back" always leads to the route and not through every stop.
  const leave = () => {
    done.add(n);
    if (w) visited.add(w.id);
    if (after) router.replace(`/tour/${id}/${n + 1}`);
    else if (opened.route === id) router.back();
    else router.replace(`/tour/${id}`);
  };

  return (
    <article className={`work tour-stop ${w?.img ? "has-art" : ""}`} style={{ "--tint": tintOf(w?.id ?? 0) } as React.CSSProperties}>
      <BackButton />
      {w?.img ? (
        <PinnedArt img={w.img} alt={w.title}>
          {speech.ready && (
            <button className="round pin-play" aria-label={speaking ? "暂停讲解" : "播放讲解"} onClick={speech.toggle}><PlayIcon playing={speaking} /></button>
          )}
        </PinnedArt>
      ) : (
        <div className="work-noimg">{w ? "这件作品没有可用的图片,到现场看真迹吧。" : "这一站是一处空间,走进去看看。"}</div>
      )}

      <div className="work-body">
        <div className="tour-bar" role="img" aria-label={`第 ${n} 站,共 ${stops.length} 站`}>
          {stops.map((x) => <i key={x.n} className={x.n === n ? "now" : x.n < n ? "past" : ""} />)}
        </div>
        <p className="tour-where">第 {n} 站,{roomOf(w?.gallery ?? s.place!.gallery)}</p>
        <h1>{title}</h1>
        <p className="tour-date">{w ? [w.artist, w.date].join(",") : s.place!.text}</p>

        <Narration text={talk.text} labels={talk.labels} speech={speech} full />
        {w && <Link className="pill line tour-more" href={`/object/${w.id}`}>看这件的完整讲解</Link>}

        <section className="tour-next">
          <h2>{after ? "去下一站" : "走完了"}</h2>
          {onward && <Narration text={onward} speech={onwardSpeech} full />}
          {!after && route.takeaways && (
            <>
              <h3>带走这几个问题</h3>
              <ol className="tour-take">{route.takeaways.map((t) => <li key={t}>{t}</li>)}</ol>
            </>
          )}
          {after && (
            <div className="tour-then">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              {w2?.img && <img src={w2.img} alt="" />}
              <span><strong>{w2 ? shortTitle(w2.title) : after.place!.name}</strong><small>{roomOf(w2?.gallery ?? after.place!.gallery)}</small></span>
            </div>
          )}
          <button className="pill solid" onClick={leave}>{after ? "我到了,开始下一站" : "完成这条路线"}</button>
        </section>
      </div>
    </article>
  );
}
