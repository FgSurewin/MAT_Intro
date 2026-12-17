"""Listens back to a recording: checks that the words were spoken and finds when each sentence starts."""
import re
from difflib import SequenceMatcher

import numpy as np

_model = None


def _whisper():
    global _model
    if _model is None:
        from faster_whisper import WhisperModel
        _model = WhisperModel("large-v3-turbo", device="cpu", compute_type="int8", cpu_threads=8)
    return _model


def _sound(c):
    """Compare by sound, not by character: the listener often picks another character with the same reading."""
    from pypinyin import lazy_pinyin
    return lazy_pinyin(c)[0]


def _digits(text):
    """2016 年 -> 二零一六年, 1300 年前 -> 一千三百年前, 48 -> 四十八, so that written and heard numbers compare equal."""
    import cn2an
    text = text.replace("〇", "零")
    text = re.sub(r"(\d{4})(?=\s*年(?!\s*(?:前|过去|来|间|历史|的历史|以前|之前|后|以后|之后)))", lambda m: "".join("零一二三四五六七八九"[int(d)] for d in m[1]), text)
    return re.sub(r"\d+(\.\d+)?", lambda m: cn2an.an2cn(m[0]), text)


def _chars(text):
    return [c for c in _digits(text) if c.isalnum()]


def listen(audio16k, sentences):
    """Returns (share of the text that was heard, start of each sentence in seconds, what was heard)."""
    segs, _ = _whisper().transcribe(audio16k, language="zh", word_timestamps=True, beam_size=5,
                                    condition_on_previous_text=False, initial_prompt="以下是普通话的博物馆讲解。")
    heard, when = [], []
    raw = ""
    for s in segs:
        for w in s.words or []:
            raw += w.word
            cs = _chars(w.word)
            for k, c in enumerate(cs):
                heard.append(_sound(c))
                when.append(w.start + (w.end - w.start) * k / len(cs))
    want, first = [], []
    for s in sentences:
        first.append(len(want))
        want += [_sound(c) for c in _chars(s)]
    blocks = SequenceMatcher(None, want, heard, autojunk=False).get_matching_blocks()
    at = {b.a + k: when[b.b + k] for b in blocks for k in range(b.size)}
    ok = 2 * sum(b.size for b in blocks) / max(1, len(want) + len(heard))
    starts = []
    for i, f in enumerate(first):
        end = first[i + 1] if i + 1 < len(first) else len(want)
        hit = next((at[k] for k in range(f, end) if k in at), starts[-1] if starts else 0.0)
        starts.append(0.0 if i == 0 else float(hit))
    return ok, [_quiet(audio16k, t) if i else 0.0 for i, t in enumerate(starts)], raw


def _quiet(a, t, sr=16000):
    """Move a start back into the pause just before it, so a jump never cuts off the first syllable."""
    step = sr // 100
    lo, hi = max(0, int((t - 0.5) * sr)), int((t + 0.15) * sr)
    frames = [(float(np.abs(a[i:i + step]).mean()), i) for i in range(lo, min(hi, len(a) - step), step)]
    if not frames:
        return t
    floor = min(f[0] for f in frames)
    last = max(i for v, i in frames if v <= floor * 1.5 + 1e-4)
    return round(last / sr, 2)
