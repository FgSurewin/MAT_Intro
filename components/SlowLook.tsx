"use client";
import { useEffect, useState } from "react";

const PROMPTS = [
  "先什么都不想,只是看。让眼睛在画面上自由游走 30 秒。",
  "你的目光第一眼落在哪里?为什么是那里?",
  "找出画面里最亮和最暗的地方。光从哪个方向来?",
  "数一数画面里有几种主要颜色。哪一种让你最舒服,哪一种让你不安?",
  "走近一步,看材料本身:笔触、刀痕、釉面、磨损。",
  "如果你能走进这个画面,会听到什么声音?闻到什么气味?",
  "给它起一个你自己的名字,不用管它真正叫什么。",
  "最后退后几步,再看一次整体。和刚开始比,你看到的有什么不同?",
];
const STEP = 25; // seconds per prompt

export default function SlowLook() {
  const [on, setOn] = useState(false);
  const [sec, setSec] = useState(0);
  useEffect(() => {
    if (!on) return;
    const t = setInterval(() => setSec((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [on]);
  const i = Math.min(PROMPTS.length - 1, Math.floor(sec / STEP));
  const done = sec >= PROMPTS.length * STEP;
  useEffect(() => {
    if (done) setOn(false);
  }, [done]);
  const mm = String(Math.floor(sec / 60)).padStart(2, "0");
  const ss = String(sec % 60).padStart(2, "0");

  return (
    <div className="slow">
      <div style={{ fontSize: 13, opacity: 0.7, letterSpacing: ".1em" }}>慢看练习 · 约 3 分钟</div>
      <div className="prompt">{on || sec > 0 ? (done ? "结束了。这 3 分钟里,你和这件作品之间发生了什么?" : PROMPTS[i]) : "选一件让你停下脚步的作品,站好,然后点开始。每 25 秒换一个问题。"}</div>
      <div className="timer">{on || sec > 0 ? `${mm}:${ss} · ${Math.min(i + 1, PROMPTS.length)}/${PROMPTS.length}` : " "}</div>
      <div className="actions" style={{ justifyContent: "center" }}>
        <button className="btn primary" onClick={() => { if (done) setSec(0); setOn(!on); }}>
          {on ? "暂停" : sec > 0 && !done ? "继续" : "开始"}
        </button>
        {sec > 0 && <button className="btn" onClick={() => { setOn(false); setSec(0); }}>重来</button>}
        {on && !done && <button className="btn" onClick={() => setSec((Math.floor(sec / STEP) + 1) * STEP)}>下一题</button>}
      </div>
    </div>
  );
}
