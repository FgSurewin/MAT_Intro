// Runs after npm install: puts the model runtime where the browser can load it, always matching the installed version.
import { copyFileSync, mkdirSync } from "node:fs";
const to = new URL("../../public/ort/", import.meta.url);
mkdirSync(to, { recursive: true });
copyFileSync(new URL("../../node_modules/onnxruntime-web/dist/ort-wasm-simd-threaded.wasm", import.meta.url), new URL("ort.wasm", to));
