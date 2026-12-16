"use client";
import { useIdSet } from "@/lib/store";

export default function WorkActions({ id, objectURL }: { id: number; objectURL: string }) {
  const visited = useIdSet("met.visited");
  const saved = useIdSet("met.saved");
  return (
    <div className="actions">
      <button className={`btn ${visited.has(id) ? "on" : "primary"}`} onClick={() => visited.toggle(id)}>
        {visited.has(id) ? "✓ 已看过" : "标记为已看"}
      </button>
      <button className={`btn ${saved.has(id) ? "on" : ""}`} onClick={() => saved.toggle(id)}>
        {saved.has(id) ? "♥ 已收藏" : "♡ 收藏"}
      </button>
      <a className="btn" href={objectURL} target="_blank" rel="noreferrer">
        Met 官网 ↗
      </a>
    </div>
  );
}
