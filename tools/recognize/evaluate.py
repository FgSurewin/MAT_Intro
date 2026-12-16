import sys, random, re, json
import numpy as np
from pathlib import Path
from PIL import Image, ImageFilter, ImageEnhance, ImageDraw
from embed import *
def phone(im, rng):
    """A rough phone photo: on a wall, at an angle, off centre, with glare, blur and a colour cast."""
    im = im.convert("RGB"); im.thumbnail((640, 640)); w, h = im.size
    W, HH = 720, 960; wall = Image.new("RGB", (W, HH), tuple(rng.randint(60, 200) for _ in range(3)))
    k = min(W / w, HH / h) * rng.uniform(.55, 1.05); cx, cy = W * rng.uniform(.4, .6), HH * rng.uniform(.4, .6)
    j = lambda: rng.uniform(-.09, .09)
    q = [(cx + (sx + j()) * w * k, cy + (sy + j()) * h * k) for sx, sy in ((-.5, -.5), (.5, -.5), (.5, .5), (-.5, .5))]
    A, b = [], []
    for (X, Y), (x, y) in zip(q, ((0, 0), (w, 0), (w, h), (0, h))):
        A += [[X, Y, 1, 0, 0, 0, -x * X, -x * Y], [0, 0, 0, X, Y, 1, -y * X, -y * Y]]; b += [x, y]
    c = np.linalg.solve(np.array(A), np.array(b))
    wall.paste(im.transform((W, HH), Image.PERSPECTIVE, c, Image.BICUBIC), mask=Image.new("L", (w, h), 255).transform((W, HH), Image.PERSPECTIVE, c))
    g = Image.new("L", (W, HH)); d = ImageDraw.Draw(g); x, y, r = rng.randint(100, 620), rng.randint(150, 800), rng.randint(40, 120); d.ellipse((x - r, y - r, x + r, y + r), fill=rng.randint(80, 220))
    wall.paste((255, 250, 235), mask=g.filter(ImageFilter.GaussianBlur(35)))
    wall = ImageEnhance.Brightness(wall).enhance(rng.uniform(.55, 1.2)).filter(ImageFilter.GaussianBlur(rng.uniform(0, 2.2)))
    a = np.asarray(wall, np.float32) * np.array([rng.uniform(.95, 1.15), 1, rng.uniform(.75, 1)]); return Image.fromarray(np.clip(a, 0, 255).astype(np.uint8))
f = sorted((H / "cache/img").glob("*.jpg")); rng = random.Random(3)
ims = {p.stem: Image.open(p).convert("RGB") for p in f}
mine = [k for k in ims if k[0] != "x"]; other = [k for k in ims if k[0] == "x"]; wid = np.array([k.split("_")[0] for k in mine])
title = {str(w["id"]): w["title"] for w in json.load(open(H / "cache/works.json", encoding="utf8"))}
ZR, ZQ = (1, 1.5), (1, 1.4)
for model in sys.argv[1:] or ["model_quantized"]:
    ses = session(model)
    E = lambda items, zs: [np.stack(e, 1) for e in zip(*[tuple(np.concatenate(v) for v in zip(*[embed(ses, [square(i, z) for i in items[a:a + 16]]) for a in range(0, len(items), 16)])) for z in zs])]
    R = E([ims[k] for k in mine], ZR); first = [k for k in mine if k.endswith("_0")]; many = [i for i, k in enumerate(mine) if (wid == wid[i]).sum() > 1]
    P = E([phone(ims[k], rng) for k in first for _ in range(4)], ZQ); pid = np.repeat([k.split("_")[0] for k in first], 4)
    X = E([phone(ims[k], rng) for k in other], ZQ); V = E([phone(ims[mine[i]], rng) for i in many], ZQ)
    for t, name in enumerate(("cls", "cls+mean")):
        sc = lambda Q: np.einsum("qzd,rvd->qrzv", Q[t], R[t]).max((2, 3))
        def top(S):
            ids = np.unique(wid); B = np.stack([S[:, wid == i].max(1) for i in ids], 1); o = np.argsort(-B, 1); return ids[o], np.take_along_axis(B, o, 1)
        pi, ps = top(sc(P)); xi, xs = top(sc(X)); S = sc(V)
        for q, i in enumerate(many): S[q, i] = -1
        vi, vs = top(S); vt = wid[many]
        print(f"{model} {name}: front photo top1 {np.mean(pi[:,0]==pid):.1%} top3 {np.mean((pi[:,:3]==pid[:,None]).any(1)):.1%} | unseen angle top1 {np.mean(vi[:,0]==vt):.1%} top3 {np.mean((vi[:,:3]==vt[:,None]).any(1)):.1%} (n={len(many)})")
        for th in (.45, .5, .55, .6, .65, .7): print(f"   >= {th}: front right {np.mean((pi[:,0]==pid)&(ps[:,0]>=th)):.0%} front wrong {np.mean((pi[:,0]!=pid)&(ps[:,0]>=th)):.1%} | angle right {np.mean((vi[:,0]==vt)&(vs[:,0]>=th)):.0%} wrong {np.mean((vi[:,0]!=vt)&(vs[:,0]>=th)):.1%} | other object accepted {np.mean(xs[:,0]>=th):.1%}")
        if t == 0: print("   misses:", sorted({title[a] for a, b in zip(pid, pi[:, 0]) if a != b}))
