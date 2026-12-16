"use client";
import Link from "next/link";
import type { WorkGuide } from "@/data/types";
import { ART, tintOf } from "@/lib/artmeta";
import { shortTitle } from "@/lib/text";
import { useIdSet } from "@/lib/store";

// Shape of a tile in the wall: the work's own shape, within sensible limits.
export const tileRatio = (id: number) => Math.max(0.72, Math.min(1.5, ART[id]?.r ?? 1));

export default function WorkTile({ w, step }: { w: WorkGuide; step?: number }) {
  const visited = useIdSet("met.visited");
  const saved = useIdSet("met.saved");
  const state = [visited.has(w.id) && "已看", saved.has(w.id) && "已收藏"].filter(Boolean).join(",");
  return (
    <Link href={`/object/${w.id}`} className={`tile ${w.img ? "" : "noimg"}`} style={{ aspectRatio: tileRatio(w.id), background: tintOf(w.id) }}>
      {w.img && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={w.img} alt="" loading="lazy" />
      )}
      {step != null && <b className="tile-step">{step}</b>}
      <span className="tile-text">
        <strong>{shortTitle(w.title)}</strong>
        <small>{w.gallery} 展厅{state && `,${state}`}</small>
      </span>
    </Link>
  );
}
