import type { WorkGuide } from "@/data/types";
import { zoneForGallery, floorLabel } from "@/lib/galleries";
import Viewer3D from "./Viewer3D";
import WorkActions from "./WorkActions";
import BackButton from "./BackButton";

const paras = (s: string) => s.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>);

export default function GuideView({ w }: { w: WorkGuide }) {
  const zone = zoneForGallery(w.gallery);
  return (
    <article>
      <div style={{ position: "relative" }}>
        <BackButton />
        {w.img ? (
          <Viewer3D src={w.img} alt={w.title} frame={w.category === "绘画" ? "painting" : "object"} />
        ) : (
          <div className="hero">
            <div className="hero-empty">
              这件作品受版权保护,Met 开放数据里没有图片。
              <br />
              到现场看真迹吧。
            </div>
          </div>
        )}
      </div>
      <div className="detail">
        <div className="badges">
          <span className="badge gray">
            {zone ? `${floorLabel(zone.floor)} · ${zone.name}` : "展厅"} · {w.gallery} 展厅
          </span>
          {w.mustSee && <span className="badge">必看</span>}
          <span className="badge gray">约 {w.minutes} 分钟</span>
        </div>
        <h1>{w.title}</h1>
        <div className="en">{w.titleEn}</div>
        <dl className="facts">
          <dt>作者</dt>
          <dd>{w.artist}<span style={{ color: "var(--muted)" }}> · {w.artistEn}</span></dd>
          <dt>年代</dt>
          <dd>{w.date}</dd>
          <dt>材质</dt>
          <dd>{w.medium}</dd>
        </dl>
        <WorkActions id={w.id} objectURL={`https://www.metmuseum.org/art/collection/search/${w.id}`} />

        <div className="tagline">{w.tagline}</div>

        <section className="section">
          <h2><span className="num">由来</span>它从哪里来</h2>
          {paras(w.origin)}
        </section>
        <section className="section">
          <h2><span className="num">价值</span>为什么重要</h2>
          {paras(w.value)}
        </section>
        <section className="section">
          <h2><span className="num">故事</span>背后的故事</h2>
          {paras(w.story)}
        </section>
        <section className="section">
          <h2><span className="num">观赏</span>站在它面前,这样看</h2>
          <ol className="steps">
            {w.howToSee.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ol>
        </section>
        <section className="section">
          <h2><span className="num">寻找</span>现场找一找</h2>
          <ul className="findlist">
            {w.lookFor.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </section>
        <section className="section">
          <div className="feel">
            <div className="label">感受氛围</div>
            {w.feel}
          </div>
        </section>
        <p className="note">图片来自大都会艺术博物馆开放数据(Open Access)。讲解为本 app 编写,仅供个人参考。</p>
      </div>
    </article>
  );
}
