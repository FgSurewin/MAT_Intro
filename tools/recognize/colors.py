"""Suggests a lib/artmeta.ts line (shape and dark page colour) for every picture that has none yet."""
import colorsys, json, re
import numpy as np
from PIL import Image
from embed import H
have = set(re.findall(r"^  (\d+): \{", (H.parent.parent / "lib/artmeta.ts").read_text("utf8"), re.M))
for w in json.loads((H / "cache/works.json").read_text("utf8")):
    p = H / f"cache/img/{w['id']}_0.jpg"
    if str(w["id"]) in have or not w["img"] or not p.exists(): continue
    im = Image.open(p).convert("RGB"); r = im.size[0] / im.size[1]
    # The middle of the picture is the work; the edges are mostly studio grey.
    a = np.asarray(im.resize((64, 64)).crop((14, 10, 50, 54)), float).reshape(-1, 3) / 255
    hsv = np.array([colorsys.rgb_to_hsv(*c) for c in a]); weight = hsv[:, 1] * hsv[:, 2]
    bins = np.bincount((hsv[:, 0] * 24).astype(int) % 24, weight, 24); bins = bins + .5 * (np.roll(bins, 1) + np.roll(bins, -1))
    near = np.abs((hsv[:, 0] * 24 - bins.argmax() - .5 + 12) % 24 - 12) < 1.5
    ang = np.angle((weight * np.exp(2j * np.pi * hsv[:, 0]))[near].sum()) / (2 * np.pi) % 1
    sat = float((hsv[:, 1] * weight)[near].sum() / max(1e-6, weight[near].sum()))
    print(f'  {w["id"]}: {{ r: {r:.3f}, tint: "hsl({ang * 360:.0f} {np.clip(sat * 70, 10, 50):.0f}% 17%)" }}, // {w["title"]}')
