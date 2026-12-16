// Prints every spoken text (works and routes) as JSON, split into sentences exactly as the app does.
import { readdirSync } from "node:fs";
import { sentencesOf, printOf } from "../../lib/sentences.ts";
import { spokenParts } from "../../lib/tour.ts";

const dir = new URL("../../data/works/", import.meta.url);
const out = new Map();
const add = (id, title, text, category = "路线") => out.set(id, { id, title, category, print: printOf(text), paragraphs: sentencesOf(text).map((p) => p.map((x) => x.s)) });
for (const f of readdirSync(dir)) {
  if (f === "index.ts" || !f.endsWith(".ts")) continue;
  const all = Object.values(await import(new URL(f, dir).href)).flat();
  for (const w of all) {
    if (w?.id && w.script) add(String(w.id), w.title, w.script, w.category);
  }
}
const routes = new URL("../../data/routes/", import.meta.url);
for (const f of readdirSync(routes)) {
  if (f === "index.ts" || !f.endsWith(".ts")) continue;
  for (const r of Object.values(await import(new URL(f, routes).href))) if (r?.chapters) for (const p of spokenParts(r)) add(p.key, r.title, p.text);
}
console.log(JSON.stringify([...out.values()]));
