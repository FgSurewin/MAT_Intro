import type { Route, RouteChapter, RouteStop } from "../data/types";

// The guided routes as a flat list of stops. Shared by the app and tools/tts, so what is read aloud
// is always exactly what is on screen.

export type Stop = RouteStop & { n: number; chapter: RouteChapter; opens: boolean }; // opens: first stop of its chapter

export function stopsOf(route: Route): Stop[] {
  let n = 0;
  return route.chapters.flatMap((chapter) => chapter.stops.map((s, i) => ({ ...s, n: ++n, chapter, opens: i === 0 })));
}

// What the guide says at a stop, with a heading for some paragraphs.
export function talkOf(s: Stop) {
  const parts: { label?: string; text: string }[] = [];
  if (s.opens) parts.push({ label: s.chapter.title, text: s.chapter.intro });
  parts.push({ label: s.skill && `这一课:${s.skill}`, text: s.focus });
  if (s.practice) parts.push({ label: "一分钟练习", text: s.practice });
  return { text: parts.map((p) => p.text).join("\n\n"), labels: parts.map((p) => p.label) };
}

// Which route overview the visitor came through, if any: the last stop then goes back to it.
export const opened = { route: "" };

export const audioKey = (route: Route, part: number | "intro" | "outro", next = false) => `${route.id}-${part}${next ? "-next" : ""}`;

// Everything in a route that gets recorded.
export function spokenParts(route: Route) {
  return [
    { key: audioKey(route, "intro"), text: route.intro },
    ...stopsOf(route).flatMap((s) => [
      { key: audioKey(route, s.n), text: talkOf(s).text },
      ...(s.bridge ? [{ key: audioKey(route, s.n, true), text: s.bridge }] : []),
    ]),
    { key: audioKey(route, "outro"), text: route.outro },
  ];
}
