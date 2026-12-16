// Prints every work that has a spoken script as JSON, split into sentences exactly as the app does.
import { readdirSync } from "node:fs";
import { sentencesOf, printOf } from "../../lib/sentences.ts";

const dir = new URL("../../data/works/", import.meta.url);
const out = new Map();
for (const f of readdirSync(dir)) {
  if (f === "index.ts" || !f.endsWith(".ts")) continue;
  const all = Object.values(await import(new URL(f, dir).href)).flat();
  for (const w of all) {
    if (w?.id && w.script) out.set(w.id, { id: w.id, title: w.title, print: printOf(w.script), paragraphs: sentencesOf(w.script).map((p) => p.map((x) => x.s)) });
  }
}
console.log(JSON.stringify([...out.values()]));
