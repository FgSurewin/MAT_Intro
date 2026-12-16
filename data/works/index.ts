import type { WorkGuide } from "../types";
import { example } from "./example";
import { groupA } from "./groupA";
import { groupB } from "./groupB";
import { groupC } from "./groupC";
import { groupD } from "./groupD";
import { groupE } from "./groupE";
import { groupF } from "./groupF";
import { groupG } from "./groupG";

export const WORKS: WorkGuide[] = [...groupA, ...groupB, ...groupC, example, ...groupD];

// 中国文物精选 (21 件), shown after the 40 highlights.
export const CHINA_WORKS: WorkGuide[] = [...groupE, ...groupF, ...groupG];

export const ALL_WORKS: WorkGuide[] = [...WORKS, ...CHINA_WORKS];

export const WORKS_BY_ID = new Map(ALL_WORKS.map((w) => [w.id, w]));
