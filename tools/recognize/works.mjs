// Prints the id, title and picture of every guide.
import { readdirSync } from "node:fs";
const dir = new URL("../../data/works/", import.meta.url);
const out = new Map();
for (const f of readdirSync(dir)) {
  if (f === "index.ts" || !f.endsWith(".ts")) continue;
  for (const w of Object.values(await import(new URL(f, dir).href)).flat()) if (w?.howToSee) out.set(w.id, { id: w.id, title: w.title, img: w.img, category: w.category });
}
console.log(JSON.stringify([...out.values()]));
