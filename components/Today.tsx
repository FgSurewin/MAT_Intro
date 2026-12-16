"use client";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { WORKS_BY_ID } from "@/data/works";
import { floorLabel, zoneForGallery } from "@/lib/galleries";
import { fullSize, HERO_IDS, posOf, tintOf } from "@/lib/artmeta";
import { shortTitle } from "@/lib/text";

const PICKS = HERO_IDS.map((id) => WORKS_BY_ID.get(id)).filter((w) => w !== undefined);

// Full-screen pick of the day; "换一件" walks through the rest.
export default function Today() {
  const [i, setI] = useState<number | null>(null); // chosen after mount: the server does not know the visitor's date
  useEffect(() => {
    const d = new Date();
    setI(Math.floor(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate()) / 86400000) % PICKS.length);
  }, []);

  const w = i == null ? null : PICKS[i];
  if (!w || i == null) return <main className="today" />;
  const zone = zoneForGallery(w.gallery);
  const title = shortTitle(w.title);
  return (
    <main className="today" style={{ "--tint": tintOf(w.id) } as React.CSSProperties}>
      <Image
        key={w.id}
        className="today-art"
        src={fullSize(w.img)}
        alt={w.title}
        fill
        loading="eager"
        sizes="(max-width: 560px) 220vw, 1200px"
        style={{ objectPosition: posOf(w.id), backgroundImage: `url(${w.img})`, backgroundPosition: posOf(w.id) }}
      />
      <div className="today-shade" />
      <div className="today-top">
        <span>大都会私人导览</span>
        <Link href="/guide" className="pill glass">怎么看</Link>
      </div>
      <h1 className={`today-title ${title.length > 7 ? "long" : ""}`}>{title}</h1>
      <div className="today-foot">
        <p>{w.tagline}</p>
        <div className="today-row">
          <span>{zone ? `${floorLabel(zone.floor)} ` : ""}{w.gallery} 展厅<br />看 {w.minutes} 分钟</span>
          <button className="pill glass" onClick={() => setI((i + 1) % PICKS.length)}>换一件</button>
          <Link className="pill solid" href={`/object/${w.id}`}>去看它</Link>
        </div>
      </div>
    </main>
  );
}
