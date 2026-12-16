import type { WorkGuide } from "../types";
import { example } from "./example";
import { groupA } from "./groupA";
import { groupB } from "./groupB";
import { groupC } from "./groupC";
import { groupD } from "./groupD";
import { groupE } from "./groupE";
import { groupF } from "./groupF";
import { groupG } from "./groupG";
import { groupH } from "./groupH";
import { groupI } from "./groupI";
import { groupJ } from "./groupJ";
import { groupK } from "./groupK";

export const WORKS: WorkGuide[] = [...groupA, ...groupB, ...groupC, example, ...groupD];

// 中国文物精选 (21 件), shown after the 40 highlights.
export const CHINA_WORKS: WorkGuide[] = [...groupE, ...groupF, ...groupG];

// 埃及 (24 件) 与 希腊罗马 (24 件), added 2026-12-16 for the two civilization routes.
export const EGYPT_WORKS: WorkGuide[] = [...groupH, ...groupI];
export const GREEK_ROMAN_WORKS: WorkGuide[] = [...groupJ, ...groupK];

export const ALL_WORKS: WorkGuide[] = [...WORKS, ...CHINA_WORKS, ...EGYPT_WORKS, ...GREEK_ROMAN_WORKS];

export const WORKS_BY_ID = new Map(ALL_WORKS.map((w) => [w.id, w]));
