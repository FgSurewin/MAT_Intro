"use client";
import { useState } from "react";
import Link from "next/link";
import type { MetLite } from "@/lib/met";
import { WORKS, WORKS_BY_ID } from "@/data/works";
import WorkCard from "./WorkCard";

const PAGE = 12;

export default function SearchView() {
  const [q, setQ] = useState("");
  const [onView, setOnView] = useState(true);
  const [ids, setIds] = useState<number[] | null>(null);
  const [total, setTotal] = useState(0);
  const [objs, setObjs] = useState<Record<number, MetLite | null>>({});
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(0);

  const local = q.trim()
    ? WORKS.filter((w) =>
        [w.title, w.titleEn, w.artist, w.artistEn].some((s) => s.toLowerCase().includes(q.trim().toLowerCase())),
      )
    : [];

  async function loadObjects(list: number[]) {
    // fetch a few at a time to stay polite to the Met API
    for (let i = 0; i < list.length; i += 4) {
      const chunk = list.slice(i, i + 4);
      const res = await Promise.all(
        chunk.map((id) =>
          fetch(`/api/met/object/${id}`)
            .then((r) => (r.ok ? r.json() : null))
            .catch(() => null),
        ),
      );
      setObjs((prev) => {
        const next = { ...prev };
        chunk.forEach((id, k) => (next[id] = res[k]));
        return next;
      });
    }
  }

  async function run(off = 0) {
    const term = q.trim();
    if (!term) return;
    setLoading(true);
    try {
      const r = await fetch(`/api/met/search?q=${encodeURIComponent(term)}&onView=${onView ? 1 : 0}&offset=${off}&limit=${PAGE}`);
      const j = (await r.json()) as { total: number; objectIDs: number[] };
      const newIds = j.objectIDs.filter((id) => !WORKS_BY_ID.has(id));
      setTotal(j.total);
      setOffset(off);
      setIds((prev) => (off === 0 ? newIds : [...(prev || []), ...newIds]));
      await loadObjects(newIds);
    } catch {
      setIds([]);
    } finally {
      setLoading(false);
    }
  }

  return (
    <div>
      <form className="searchbar" onSubmit={(e) => { e.preventDefault(); run(0); }}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="中文找精选,英文搜全馆,如 Monet、jade" enterKeyHint="search" />
        <button className="btn primary" type="submit">搜索</button>
      </form>
      <label className="toggle">
        <input type="checkbox" checked={onView} onChange={(e) => setOnView(e.target.checked)} /> 只看目前展出的
      </label>

      {local.length > 0 && (
        <>
          <h3 style={{ fontFamily: "var(--serif)", margin: "8px 0" }}>精选里的结果</h3>
          <div className="list">{local.map((w) => <WorkCard key={w.id} w={w} />)}</div>
        </>
      )}

      {ids && (
        <>
          <h3 style={{ fontFamily: "var(--serif)", margin: "18px 0 4px" }}>全馆藏品</h3>
          <p className="note" style={{ margin: "0 0 8px" }}>Met 官方数据,共 {total} 件匹配(只支持英文检索)。</p>
          {ids.length === 0 && !loading && <div className="empty">没有找到。试试英文关键词。</div>}
          <div className="list">
            {ids.map((id) => {
              const o = objs[id];
              if (o === null) return null;
              return (
                <Link key={id} href={`/object/${id}`} className="card">
                  <div className="card-thumb">
                    {o?.primaryImageSmall ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={o.primaryImageSmall} alt={o.title} loading="lazy" />
                    ) : (
                      <span style={{ fontSize: 12, color: "#8b8174" }}>{o ? "无图" : "…"}</span>
                    )}
                  </div>
                  <div className="card-body">
                    <div className="card-title" style={{ fontSize: 15 }}>{o?.title || "加载中…"}</div>
                    <div className="card-meta">{[o?.artistDisplayName || o?.culture, o?.objectDate].filter(Boolean).join(" · ")}</div>
                    {o && (
                      <div className="badges">
                        <span className="badge gray">{o.GalleryNumber ? `${o.GalleryNumber} 展厅` : "未展出"}</span>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
          {offset + PAGE < total && (
            <div className="actions" style={{ justifyContent: "center" }}>
              <button className="btn" disabled={loading} onClick={() => run(offset + PAGE)}>{loading ? "加载中…" : "加载更多"}</button>
            </div>
          )}
        </>
      )}
      {loading && !ids && <div className="empty">搜索中…</div>}
      {!q && !ids && <div className="empty">可以用中文搜 40 件精选(比如“梵高”“佛”),<br />用英文搜大都会全部藏品。</div>}
    </div>
  );
}
