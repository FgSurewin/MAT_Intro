"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import type { MetLite } from "@/lib/met";
import { ALL_WORKS, WORKS_BY_ID } from "@/data/works";
import WorkCard from "./WorkCard";

const PAGE = 12;

// The last search, so coming back from a work shows the same results.
const last = { q: "", onView: true, ids: null as number[] | null, total: 0, objs: {} as Record<number, MetLite | null>, offset: 0, hits: [] as number[] };

export default function SearchView() {
  const [q, setQ] = useState(last.q);
  const [onView, setOnView] = useState(last.onView);
  const [ids, setIds] = useState<number[] | null>(last.ids);
  const [total, setTotal] = useState(last.total);
  const [objs, setObjs] = useState<Record<number, MetLite | null>>(last.objs);
  const [loading, setLoading] = useState(false);
  const [offset, setOffset] = useState(last.offset);
  const [hits, setHits] = useState<number[]>(last.hits);
  useEffect(() => {
    Object.assign(last, { q, onView, ids, total, objs, offset, hits });
  }, [q, onView, ids, total, objs, offset, hits]);

  // Guided works match by name, or because the Met search found them (for example by the number on the label).
  const local = q.trim()
    ? ALL_WORKS.filter((w) => hits.includes(w.id) ||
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
      setHits(j.objectIDs.filter((id) => WORKS_BY_ID.has(id)));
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
        <input value={q} onChange={(e) => { setQ(e.target.value); setHits([]); }} placeholder="中文找精选,英文搜全馆,如 Monet、jade" enterKeyHint="search" />
        <button className="btn primary" type="submit">搜索</button>
      </form>
      <label className="toggle">
        <input type="checkbox" checked={onView} onChange={(e) => setOnView(e.target.checked)} /> 只看目前展出的
      </label>

      {local.length > 0 && (
        <>
          <h2 className="sub">精选里的结果</h2>
          <div className="list">{local.map((w) => <WorkCard key={w.id} w={w} />)}</div>
        </>
      )}

      {ids && (
        <>
          <h2 className="sub">全馆藏品</h2>
          <p className="note" style={{ margin: "0 0 8px" }}>Met 官方数据,共 {total} 件匹配(只支持英文检索)。</p>
          {ids.length === 0 && !hits.length && !loading && <div className="empty">没有找到。试试英文关键词。</div>}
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
                      <span className="thumb-empty">{o ? "无图" : "…"}</span>
                    )}
                  </div>
                  <div className="card-body">
                    <div className="card-title met">{o?.title || "加载中…"}</div>
                    <div className="card-meta">{[o?.artistDisplayName || o?.culture, o?.objectDate].filter(Boolean).join(",")}</div>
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
      {!q && !ids && <div className="empty">可以用中文搜 {ALL_WORKS.length} 件精选(比如“梵高”“佛”),<br />用英文搜大都会全部藏品。</div>}
    </div>
  );
}
