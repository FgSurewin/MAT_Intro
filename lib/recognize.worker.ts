// Runs the picture model away from the page, so the page stays responsive.
import * as ort from "onnxruntime-web/wasm";

ort.env.wasm.numThreads = 1; // more threads need special page headers
ort.env.wasm.wasmPaths = { wasm: "/ort/ort.wasm" };

let session: Promise<ort.InferenceSession> | null = null;
const load = () => (session ??= ort.InferenceSession.create("/recognize/dinov2-small-q8.onnx", { executionProviders: ["wasm"] }));

self.onmessage = async (e: MessageEvent<{ n: number; pixels?: Float32Array; size: number }>) => {
  const { n, pixels, size } = e.data;
  try {
    const s = await load();
    if (!pixels) return self.postMessage({ n });
    const count = pixels.length / (3 * size * size);
    const out = await s.run({ [s.inputNames[0]]: new ort.Tensor("float32", pixels, [count, 3, size, size]) });
    const t = out[s.outputNames[0]];
    const [, tokens, dim] = t.dims;
    const all = t.data as Float32Array;
    // The first token of each picture sums it up.
    const prints = Array.from({ length: count }, (_, i) => all.slice(i * tokens * dim, i * tokens * dim + dim));
    self.postMessage({ n, prints });
  } catch (err) {
    session = null; // let the next try load again
    self.postMessage({ n, error: String(err) });
  }
};
