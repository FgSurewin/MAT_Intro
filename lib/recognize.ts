import IDS from "./recognize-works.json";

// Finds which guided work a photo shows. Everything happens on the phone; the photo is never uploaded.
// How the fingerprints are made and how well this works: tools/recognize/README.md.

const SIZE = 224;
const MEAN = [0.485, 0.456, 0.406];
const STD = [0.229, 0.224, 0.225];
const ZOOMS = [1, 1.4];

export type Match = { id: number; score: number };
type Reply = { n: number; prints?: Float32Array[]; error?: string };

let worker: Worker | null = null;
let count = 0;
const waiting = new Map<number, { ok: (r: Reply) => void; no: (e: Error) => void }>();

function ask(pixels?: Float32Array): Promise<Reply> {
  if (!worker) {
    worker = new Worker(new URL("./recognize.worker.ts", import.meta.url), { type: "module" });
    worker.onmessage = (e: MessageEvent<Reply>) => {
      const w = waiting.get(e.data.n);
      waiting.delete(e.data.n);
      if (e.data.error) w?.no(new Error(e.data.error));
      else w?.ok(e.data);
    };
    worker.onerror = (e) => {
      waiting.forEach((w) => w.no(new Error(e.message)));
      waiting.clear();
      worker = null;
    };
  }
  return new Promise((ok, no) => {
    const n = ++count;
    waiting.set(n, { ok, no });
    worker!.postMessage({ n, pixels, size: SIZE });
  });
}

let prints: Promise<Float32Array[]> | null = null;
function loadPrints() {
  return (prints ??= fetch("/recognize/works.bin")
    .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`works.bin ${r.status}`))))
    .then((b) => {
      const all = new Int8Array(b);
      const dim = all.length / IDS.length;
      return IDS.map((_, i) => unit(Float32Array.from(all.subarray(i * dim, (i + 1) * dim))));
    })
    .catch((e) => {
      prints = null;
      throw e;
    }));
}

function unit(v: Float32Array) {
  const len = Math.hypot(...v) || 1;
  return v.map((x) => x / len);
}

// Loads the model ahead of the first photo.
export const warmUp = () => Promise.all([ask(), loadPrints()]).then(() => {});

// The middle square of the photo. Shrinks in halves first: one big step makes canvas pictures jagged.
function square(img: HTMLImageElement, zoom: number) {
  let s = Math.min(img.naturalWidth, img.naturalHeight) / zoom;
  let from: CanvasImageSource = img;
  let x = (img.naturalWidth - s) / 2;
  let y = (img.naturalHeight - s) / 2;
  let to = SIZE;
  while (to * 2 < s) to *= 2;
  let ctx: CanvasRenderingContext2D;
  for (;;) {
    const c = document.createElement("canvas");
    c.width = c.height = to;
    ctx = c.getContext("2d", { willReadFrequently: to === SIZE })!;
    ctx.imageSmoothingQuality = "high";
    ctx.drawImage(from, x, y, s, s, 0, 0, to, to);
    if (to === SIZE) break;
    from = c;
    x = y = 0;
    s = to;
    to /= 2;
  }
  return ctx.getImageData(0, 0, SIZE, SIZE).data;
}

// Best matches first, one per work. A score near 1 is the same picture; see `sure` and `maybe`.
export async function recognize(url: string): Promise<Match[]> {
  const img = new Image();
  img.src = url;
  await img.decode();
  const n = SIZE * SIZE;
  const pixels = new Float32Array(ZOOMS.length * 3 * n);
  ZOOMS.forEach((z, k) => {
    const d = square(img, z);
    for (let i = 0; i < n; i++) for (let c = 0; c < 3; c++) pixels[(k * 3 + c) * n + i] = (d[i * 4 + c] / 255 - MEAN[c]) / STD[c];
  });
  const [known, reply] = await Promise.all([loadPrints(), ask(pixels)]);
  const best = new Map<number, number>();
  for (const q of reply.prints!.map(unit)) {
    known.forEach((v, i) => {
      let dot = 0;
      for (let k = 0; k < v.length; k++) dot += v[k] * q[k];
      if (dot > (best.get(IDS[i]) ?? -1)) best.set(IDS[i], dot);
    });
  }
  return [...best].map(([id, score]) => ({ id, score })).sort((a, b) => b.score - a.score);
}

export const SURE = 0.7;
export const MAYBE = 0.5;
