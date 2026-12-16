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
};
