"use client";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import type { WorkGuide } from "@/data/types";
import { WORKS_BY_ID } from "@/data/works";
import { posOf, tintOf } from "@/lib/artmeta";
import { shortTitle } from "@/lib/text";

const points = (list: { title: string; text: string }[]) => <ol className="points">{list.map((p, i) => <li key={i}><strong>{p.title}</strong><p>{p.text}</p></li>)}</ol>;
const bullets = (list: string[]) => <ul className="finds">{list.map((s, i) => <li key={i}>{s}</li>)}</ul>;
const paras = (s: string) => s.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>);
const MESSAGE = "想说什么"; // the one section of a painting that starts open
type Section = { nav: string; title: string; body: React.ReactNode };

// One long page in reading order. Sections without content are left out, so works that
// only have the older write-up still read well.
function sectionsOf(w: WorkGuide): Section[] {
  const near = (w.nearby ?? []).flatMap((id) => WORKS_BY_ID.get(id) ?? []);
  const nearby = near.length > 0 && {
    nav: "顺路看", title: "顺路看",
    body: (
      <div className="near">
        {near.map((n) => (
          <Link key={n.id} href={`/object/${n.id}`}>
            {n.img ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={n.img} alt="" loading="lazy" style={{ objectPosition: posOf(n.id) }} />
            ) : (
              <i style={{ background: tintOf(n.id) }} />
            )}
            <span><strong>{shortTitle(n.title)}</strong><small>{n.gallery} 展厅</small></span>
          </Link>
        ))}
      </div>
    ),
  };
  const a = w.appreciation;
  const all: (Section | false | undefined)[] = a ? [
    // Paintings: what it says and how, before where it came from. Market and collecting notes are left out.
    { nav: MESSAGE, title: "画家想说什么", body: paras(a.message) },
    { nav: "怎么画", title: "画家是怎么“说”出来的", body: points(a.howItSays) },
    { nav: "细节", title: "细节里的意思", body: points(a.details.map((d) => ({ title: d.detail, text: d.meaning }))) },
    { nav: "当时", title: "画这幅画时的画家", body: paras(a.context) },
    { nav: "读法", title: "不同的读法", body: points(a.readings) },
    { nav: "问自己", title: "问问自己", body: bullets(a.questions) },
    { nav: "对照", title: "对照着看", body: paras(a.compare) },
    { nav: "由来", title: "由来", body: paras(w.origin) },
    { nav: "地位", title: "历史与艺术地位", body: paras(w.value) },
    { nav: "故事", title: "背后的故事", body: paras(w.story) },
    !!w.people && { nav: "人物", title: "背后的人", body: paras(w.people) },
    !!w.worldThen && { nav: "同时期", title: "同一时期的世界", body: paras(w.worldThen) },
    { nav: "找一找", title: "现场找一找", body: bullets(w.lookFor) },
    { nav: "氛围", title: "感受氛围", body: <p className="feel">{w.feel}</p> },
    nearby,
  ] : [
    !!w.use && { nav: "用途", title: "它是做什么用的", body: paras(w.use) },
    w.price && {
      nav: "价钱", title: "值多少钱",
      body: (
        <>
          <p className="price-sum">{w.price.summary}</p>
          {w.price.comps.length > 0 && (
            <ul className="comps">
              {w.price.comps.map((c, i) => (
                <li key={i}>
                  <strong>{c.amount}</strong>
                  <span>{c.label}</span>
                  <a href={c.url} target="_blank" rel="noreferrer">看出处</a>
                </li>
              ))}
            </ul>
          )}
          {w.price.note && <div className="price-note">{paras(w.price.note)}</div>}
        </>
      ),
    },
    !!w.precious?.length && {
      nav: "贵在哪", title: "贵在哪里",
      body: points(w.precious),
    },
    !!w.expertEye?.length && { nav: "行家", title: "行家怎么看", body: points(w.expertEye) },
    { nav: "由来", title: "由来", body: paras(w.origin) },
    { nav: "地位", title: "历史与艺术地位", body: paras(w.value) },
    { nav: "故事", title: "背后的故事", body: paras(w.story) },
    !!w.people && { nav: "人物", title: "背后的人", body: paras(w.people) },
    !!w.worldThen && { nav: "同时期", title: "同一时期的世界", body: paras(w.worldThen) },
    !!w.familiar && { nav: "联系", title: "和你熟悉的连起来", body: paras(w.familiar) },
    !!w.collectors && { nav: "收藏", title: "藏家看重什么", body: paras(w.collectors) },
    !!w.siblings && { nav: "同类", title: "它的兄弟姐妹", body: paras(w.siblings) },
    { nav: "找一找", title: "现场找一找", body: bullets(w.lookFor) },
    !!w.trivia?.length && { nav: "冷知识", title: "冷知识与常见误解", body: bullets(w.trivia) },
    { nav: "氛围", title: "感受氛围", body: <p className="feel">{w.feel}</p> },
    !!w.terms?.length && {
      nav: "词典", title: "小词典",
      body: <dl className="terms">{w.terms.map((t) => <div key={t.term}><dt>{t.term}</dt><dd>{t.explain}</dd></div>)}</dl>,
    },
    nearby,
  ];
  return all.filter((s): s is Section => !!s);
}

export default function WorkSections({ w }: { w: WorkGuide }) {
  const sections = sectionsOf(w);
  const nav = useRef<HTMLElement>(null);
  const body = useRef<HTMLDivElement>(null);
  const [on, setOn] = useState(0);
  const [stuck, setStuck] = useState(false);
  // With a quick overview on top, the long sections start closed and open one by one.
  const folds = !!w.quick?.length;
  const [opened, setOpened] = useState<string[]>(w.appreciation ? [MESSAGE] : []);
  const flip = (nav: string) => setOpened((v) => (v.includes(nav) ? v.filter((x) => x !== nav) : [...v, nav]));

  useEffect(() => {
    const read = () => {
      if (!nav.current || !body.current) return;
      const bar = nav.current.parentElement!.getBoundingClientRect();
      setStuck(bar.top <= parseFloat(getComputedStyle(nav.current.parentElement!).top) + 1);
      const tops = [...body.current.children].map((el) => el.getBoundingClientRect().top);
      const end = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 4;
      setOn(end ? tops.length - 1 : Math.max(0, tops.filter((t) => t <= bar.bottom + 40).length - 1));
    };
    read();
    window.addEventListener("scroll", read, { passive: true });
    return () => window.removeEventListener("scroll", read);
  }, []);

  // Keep the current name visible in the bar.
  useEffect(() => {
    const bar = nav.current;
    const b = bar?.children[on] as HTMLElement | undefined;
    if (bar && b) bar.scrollTo({ left: b.offsetLeft - bar.clientWidth / 2 + b.offsetWidth / 2, behavior: "smooth" });
  }, [on]);

  const go = (i: number) => {
    const nav = sections[i].nav;
    if (folds && !opened.includes(nav)) flushSync(() => flip(nav));
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    body.current?.children[i].scrollIntoView({ behavior: calm ? "auto" : "smooth" });
  };

  return (
    <>
      <div className={`secbar ${stuck ? "stuck" : ""}`}>
      <nav ref={nav} className="secnav" aria-label="讲解目录">
        {sections.map((s, i) => (
          <button key={s.nav} className={i === on ? "on" : ""} aria-current={i === on || undefined} onClick={() => go(i)}>{s.nav}</button>
        ))}
      </nav>
      </div>
      <div ref={body} className="prose">
        {sections.map((s) => {
          const open = !folds || opened.includes(s.nav);
          return (
            <section key={s.nav} className={folds ? "fold" : ""}>
              <h2>{folds ? <button aria-expanded={open} onClick={() => flip(s.nav)}>{s.title}<i aria-hidden="true" /></button> : s.title}</h2>
              {open && s.body}
            </section>
          );
        })}
      </div>
    </>
  );
}
