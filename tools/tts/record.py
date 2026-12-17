"""Records every spoken text (works and routes), and tells the app when each sentence starts.

    .venv/Scripts/python record.py            # new and changed scripts only
    .venv/Scripts/python record.py 39666 china-history-3   # these, again
    .venv/Scripts/python record.py --check    # list what is missing, record nothing

Writes public/audio/<id>.mp3 and lib/audio.json.
"""
import argparse
import json
import subprocess
import time
from pathlib import Path

import numpy as np

import voice  # the chosen model and speaker
from listen import listen

HERE = Path(__file__).parent
ROOT = HERE.parent.parent
AUDIO = ROOT / "public" / "audio"
INDEX = ROOT / "lib" / "audio.json"
GAP = 0.7  # seconds of silence between paragraphs
GOOD = 0.96  # share of the text that must be heard back
TRIES = 4


def scripts():
    out = subprocess.run(["node", "--no-warnings", str(HERE / "scripts.mjs")], capture_output=True, check=True)
    return json.loads(out.stdout.decode("utf8"))


def to16k(a, sr):
    import librosa
    return librosa.resample(a.astype(np.float32), orig_sr=sr, target_sr=16000)


def trim(a, sr):
    """Cut silence at both ends, leaving a short breath."""
    loud = np.flatnonzero(np.abs(a) > 0.01)
    if not len(loud):
        return a
    pad = int(sr * 0.08)
    return a[max(0, loud[0] - pad):loud[-1] + pad * 2]


def save_mp3(path, a, sr):
    import av
    pcm = (np.clip(a, -1, 1) * 32767).astype(np.int16)
    part = path.with_suffix(".part")
    with av.open(str(part), "w", format="mp3") as f:
        s = f.add_stream("libmp3lame", rate=sr, layout="mono")
        s.bit_rate = 64000
        frame = av.AudioFrame.from_ndarray(pcm[None, :], format="s16", layout="mono")
        frame.sample_rate = sr
        res = av.AudioResampler(format=s.codec_context.format, layout="mono", rate=sr, frame_size=s.codec_context.frame_size or 1152)
        for fr in [*res.resample(frame), *res.resample(None)]:
            f.mux(s.encode(fr))
        f.mux(s.encode(None))
    part.replace(path)


def record(work, first=0):
    parts, starts, t, worst = [], [], 0.0, 1.0
    for n, sentences in enumerate(work["paragraphs"]):
        best = None
        for k in range(TRIES):
            a, sr = voice.say("".join(sentences), seed=1000 * (first + k) + 7)
            a = trim(a, sr)
            ok, at, heard = listen(to16k(a, sr), sentences)
            if best is None or ok > best[0]:
                best = (ok, at, heard, a)
            if ok >= GOOD:
                break
        ok, at, heard, a = best
        worst = min(worst, ok)
        if ok < GOOD:
            print(f"  ? paragraph {n + 1} matched {ok:.0%}, please listen. Heard: {heard}", flush=True)
        if parts:
            parts.append(np.zeros(int(sr * GAP), dtype=np.float32))
            t += GAP
        starts += [round(t + x, 2) for x in at]
        parts.append(a.astype(np.float32))
        t += len(a) / sr
    a = np.concatenate(parts)
    a = a * min(0.95 / max(1e-6, np.abs(a).max()), 0.09 / max(1e-6, np.sqrt((a ** 2).mean())))  # same loudness for all
    return a, sr, starts, worst


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("ids", nargs="*")
    ap.add_argument("--skip", help="leave out a category, for example 绘画")
    ap.add_argument("--check", action="store_true")
    ap.add_argument("--take", type=int, default=0, help="another number gives another reading of the same text")
    o = ap.parse_args()
    AUDIO.mkdir(parents=True, exist_ok=True)
    index = json.loads(INDEX.read_text("utf8")) if INDEX.exists() else {}
    works = [w for w in scripts() if w["category"] != o.skip]
    todo = [w for w in works if (w["id"] in o.ids if o.ids else
            index.get(w["id"], {}).get("print") != w["print"] or not (AUDIO / f"{w['id']}.mp3").exists())]
    print(f"{len(works)} texts to speak, {len(todo)} to record")
    for w in todo:
        if o.check:
            print(" ", w["id"], w["title"])
            continue
        t0 = time.time()
        a, sr, starts, ok = record(w, o.take * TRIES)
        save_mp3(AUDIO / f"{w['id']}.mp3", a, sr)
        index[w["id"]] = {"print": w["print"], "seconds": round(len(a) / sr, 1), "starts": starts}
        INDEX.write_text(json.dumps(dict(sorted(index.items(), key=lambda x: [t.zfill(9) for t in x[0].split("-")])), separators=(",", ":")).replace('},"', '},\n"') + "\n", "utf8")
        print(f"{w['id']} {w['title']}: {len(a) / sr:.0f}s, matched {ok:.0%}, took {time.time() - t0:.0f}s", flush=True)


if __name__ == "__main__":
    main()
