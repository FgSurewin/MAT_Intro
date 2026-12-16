"use client";
import Link from "next/link";
import { useEffect, useState } from "react";
import { WORKS_BY_ID } from "@/data/works";
import { MAYBE, SURE, recognize, warmUp, type Match } from "@/lib/recognize";

// Kept while the app is open, so coming back from a work still shows the photo and the choices.
const last = { photo: null as string | null, found: null as Match[] | null };

export default function ScanView() {
  const [photo, setPhoto] = useState(last.photo);
  const [found, setFound] = useState(last.found);
  const [ready, setReady] = useState<"loading" | "yes" | "no">("loading");
  const [state, setState] = useState<"idle" | "busy" | "failed">("idle");

  useEffect(() => {
    warmUp().then(() => setReady("yes"), () => setReady("no"));
  }, []);

  async function look(file: File | undefined) {
    if (!file) return;
    if (last.photo) URL.revokeObjectURL(last.photo);
    const url = URL.createObjectURL(file);
    last.photo = url;
    last.found = null;
    setPhoto(url);
    setFound(null);
    setState("busy");
    try {
      const m = await recognize(url);
      if (last.photo !== url) return; // a newer photo took over
      last.found = m;
      setFound(m);
      setState("idle");
      setReady("yes");
    } catch {
      if (last.photo === url) setState("failed");
    }
  }

  const pick = (label: string, look_: string, camera: boolean) => (
    <label className={`pill ${look_}`}>
      <input type="file" accept="image/*" {...(camera ? { capture: "environment" as const } : {})} onChange={(e) => { look(e.target.files?.[0]); e.target.value = ""; }} />
      {label}
    </label>
  );

  const top = found?.filter((m) => m.score >= MAYBE).slice(0, 3) ?? [];
  const sure = top.length > 0 && top[0].score >= SURE;
  const rest = sure ? top.slice(1) : top;
  const first = sure ? WORKS_BY_ID.get(top[0].id) : undefined;

  return (
    <div className="scan">
      {photo ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img className="scan-photo" src={photo} alt="你拍的照片" />
      ) : (
        <p className="scan-hint">站在作品正前方,让它占满画面。认出来后,就能直接听讲解、看故事。</p>
      )}

      <div role="status">
        {state === "busy" && <p className="scan-msg">{ready === "loading" ? "正在准备识别,第一次会久一点…" : "正在认…"}</p>}
        {state === "failed" && <p className="scan-msg">没能完成识别。检查一下网络,再拍一次。</p>}
        {found && !top.length && <p className="scan-msg">没认出来,它可能不在这 {WORKS_BY_ID.size} 件精选里。</p>}
        {found && !sure && top.length > 0 && <h2 className="sub">可能是其中一件</h2>}
      </div>

      {first && (
        <Link className="scan-first" href={`/object/${first.id}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={first.img} alt="" />
          <span>
            <small>应该是这件</small>
            <strong>{first.title}</strong>
            <em>{first.artist}</em>
          </span>
          <b className="pill solid">打开讲解</b>
        </Link>
      )}
      {first && rest.length > 0 && <h2 className="sub">不对的话,看看这几件</h2>}
      {rest.length > 0 && (
        <div className="scan-rest">
          {rest.map(({ id }) => {
            const w = WORKS_BY_ID.get(id);
            return w && (
              <Link key={id} href={`/object/${id}`}>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={w.img} alt="" />
                <strong>{w.title}</strong>
              </Link>
            );
          })}
        </div>
      )}

      <div className="scan-go">
        {pick(photo ? "再拍一张" : "拍照", found && sure ? "line" : "solid", true)}
        {pick("从相册选", "line", false)}
      </div>

      {found && <p className="note">都不是?<Link href="/search">去搜索</Link>,输入说明牌上的编号(比如 37.191.1),能查到全馆的展品。</p>}
      {!found && state !== "busy" && (
        <p className="note">
          {ready === "loading" ? "正在下载识别工具(约 40 MB,只下载一次),建议连上馆内 Wi-Fi。" : ready === "no" ? "识别工具没下载成功,拍照时会再试一次。" : "识别工具已经准备好。"}
          照片只在你的手机上比对,不会上传。
        </p>
      )}
    </div>
  );
}
