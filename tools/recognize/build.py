"""Writes the fingerprints the phone compares a photo with: public/recognize/works.bin and lib/recognize-works.json."""
import json, shutil
import numpy as np
from embed import *
ZOOMS = (1, 1.5)
OUT = H.parent.parent / "public/recognize"; OUT.mkdir(parents=True, exist_ok=True)
views = sorted((p for p in (H / "cache/img").glob("*.jpg") if p.stem[0] != "x"), key=lambda p: tuple(map(int, p.stem.split("_"))))
ses = session(); rows, ids = [], []
for p in views:
    im = Image.open(p)
    rows.append(embed(ses, [square(im, z) for z in ZOOMS])[0]); ids += [int(p.stem.split("_")[0])] * len(ZOOMS)
v = np.concatenate(rows); (OUT / "works.bin").write_bytes(np.round(v * 127 / np.abs(v).max(1, keepdims=True)).astype(np.int8).tobytes())
(OUT.parent.parent / "lib/recognize-works.json").write_text(json.dumps(ids, separators=(",", ":")) + "\n", "utf8")
shutil.copy(H / "cache/model/model_quantized.onnx", OUT / "dinov2-small-q8.onnx")
print(len(set(ids)), "works,", len(ids), "fingerprints")
