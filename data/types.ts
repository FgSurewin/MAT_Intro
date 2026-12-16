export type Category = "绘画" | "雕塑" | "古代文物" | "建筑与空间" | "工艺与装饰" | "武器与盔甲";

export type WorkGuide = {
  id: number; // Met objectID
  title: string; // 中文标题
  titleEn: string;
  artist: string; // 中文作者名, 无名氏作品写文化/工坊, 例如 "古埃及工匠"
  artistEn: string;
  date: string; // 中文年代, 例如 "1889 年" / "约公元前 1473–前 1458 年"
  medium: string; // 中文材质
  gallery: string; // 展厅号
  img: string; // Met primaryImageSmall URL ("" if none)
  category: Category;
  mustSee: boolean; // 必看
  minutes: number; // 建议停留分钟
  tagline: string; // 一句话抓住它, 25 字以内
  origin: string; // 由来: 谁、何时、为何而作, 怎样来到大都会 (2–4 段, 用 \n\n 分段)
  value: string; // 价值: 艺术史/文化上为什么重要 (1–3 段)
  story: string; // 背后的故事: 最动人的轶事或细节 (1–3 段)
  howToSee: string[]; // 怎么看: 3–5 个有顺序的观看步骤, 每步一句到两句, 告诉人站在哪里、先看什么再看什么
  lookFor: string[]; // 找一找: 3–4 个现场可以亲眼找到的细节
  feel: string; // 感受氛围: 一段带人沉浸的引导语, 第二人称, 2–4 句

  // ---- v2 fields (optional while all 60 are being rewritten) ----
  use?: string; // 用途: 它原本拿来做什么、谁在用、放在哪里 (1–2 段)
  price?: PriceInfo; // 值多少钱: 只给有出处的市场参考
  precious?: Point[]; // 贵在哪里: 3–5 条, 每条一个短标题 + 一两句解释
  collectors?: string; // 藏家看重什么: 为什么值得收藏, 市场上怎么判断这类东西的高低 (1–2 段)
  siblings?: string; // 它的“兄弟姐妹”: 世界上同类或同组作品在哪里 (1 段)
  terms?: Term[]; // 小词典: 2–4 个专业词
  nearby?: number[]; // 顺路看: 附近值得一起看的作品 id

  // ---- v3: tour-guide fields ----
  quick?: string[]; // 30 秒速览: 正好 3 句: 这是什么 / 为什么出名 / 现在先看哪里
  script?: string; // 导游口播: 60–90 秒、适合朗读的讲解词, 以一个问题开场, 口语化, 不用括号和链接
  people?: string; // 背后的人: 制作者、使用者、委托人、收藏者/捐赠者的故事 (1–2 段)
  worldThen?: string; // 同一时期的世界: 同年代中外大事, 能连到馆内其他作品更好 (1 段)
  expertEye?: Point[]; // 行家怎么看: 鉴定/辨识要点 (瓷器看发色釉面款识, 画作看手笔), 3–4 条
  trivia?: string[]; // 冷知识与常见误解: 1–3 条
  familiar?: string; // 和你熟悉的连起来: 联系中国观众熟悉的博物馆、文物、历史或日常 (1 段)
  // v4, paintings only (category "绘画"): how to appreciate it. When present, the UI shows this
  // and hides use / price / precious / collectors / siblings / terms / expertEye / trivia / familiar.
  appreciation?: Appreciation;
};

export type Point = { title: string; text: string };
export type Term = { term: string; explain: string };
export type PriceInfo = {
  summary: string; // 一句话结论, 例如 “无价, 但同类拍卖价约 2000 万美元”
  comps: { label: string; amount: string; url: string }[]; // 有据可查的参考价 (拍卖成交 / 估价 / 博物馆购入价)
  note?: string; // 说明: 博物馆藏品不出售、汇率、估价与成交的区别等
};

export type Appreciation = {
  firstLook: string; // 先感受 30 秒
  message: string; // 画家想说什么 (artist's own words first, then mainstream reading)
  howItSays: Point[]; // 他是怎么"说"出来的: 构图 / 光 / 色彩 / 笔触 ...
  details: { detail: string; meaning: string }[]; // 细节里的意思
  context: string; // 画这幅画时的他
  readings: Point[]; // 不同的读法
  questions: string[]; // 问问自己
  compare: string; // 对照着看
};

// ---- Guided routes (data/routes) ----
// Every text field here follows the script rules (short sentences ending in 。！？,
// no Latin letters) so the UI side can record intro / chapter intro / focus / bridge / outro.
export type RoutePlace = {
  name: string;
  gallery: string;
  text: string; // what this place is (used when the stop has no WorkGuide)
};

export type RouteStop = {
  workId?: number; // a WorkGuide id (WORKS_BY_ID); omit for a place stop
  place?: RoutePlace; // a room or space without its own WorkGuide
  skill?: string; // painting route: the one skill this stop teaches
  focus: string; // what to say/look at here, in the route's story
  practice?: string; // a one-minute exercise
  bridge?: string; // spoken transition to the next stop
};

export type RouteChapter = {
  title: string;
  era?: string;
  intro: string;
  stops: RouteStop[];
};

export type Route = {
  id: string;
  title: string;
  subtitle: string;
  minutes: number;
  intro: string;
  chapters: RouteChapter[];
  outro: string;
  takeaways?: string[]; // the method the visitor leaves with
};
