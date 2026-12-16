import type { WorkGuide } from "../types";
import { example } from "./example";
import { groupA } from "./groupA";
import { groupB } from "./groupB";
import { groupC } from "./groupC";
import { groupD } from "./groupD";

export const WORKS: WorkGuide[] = [...groupA, ...groupB, ...groupC, example, ...groupD];

export const WORKS_BY_ID = new Map(WORKS.map((w) => [w.id, w]));
