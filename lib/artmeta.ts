// Look-and-feel data for each work, kept apart from the guide text in data/works.
// r = image width / height. tint = dark page colour taken from the work.
// Works without an image have no entry here and use TINT_ONLY.
export const ART: Record<number, { r: number; tint: string }> = {
  547802: { r: 0.748, tint: "hsl(33 26% 20%)" }, // 丹铎神庙
  543937: { r: 1.765, tint: "hsl(95 12% 15%)" }, // 佩尔奈卜马斯塔巴墓
  544227: { r: 0.749, tint: "hsl(188 60% 16%)" }, // 河马“威廉”
  544450: { r: 0.750, tint: "hsl(34 32% 17%)" }, // 哈特谢普苏特坐像
  253370: { r: 0.671, tint: "hsl(18 30% 20%)" }, // 大理石青年立像(库罗斯)
  318622: { r: 0.742, tint: "hsl(38 18% 17%)" }, // 伊迪娅王太后吊坠面具
  24671: { r: 0.750, tint: "hsl(215 14% 18%)" }, // 法国国王亨利二世的盔甲
  23939: { r: 0.782, tint: "hsl(355 38% 18%)" }, // 第三代坎伯兰伯爵乔治·克利福德的成套盔甲
  199003: { r: 1.387, tint: "hsl(30 28% 18%)" }, // 贝莱斯布兰科城堡庭院
  198556: { r: 1.250, tint: "hsl(24 55% 17%)" }, // 古比奥公爵宫书房
  204758: { r: 0.753, tint: "hsl(260 10% 16%)" }, // 珀尔修斯手提美杜莎之首
  204812: { r: 0.750, tint: "hsl(220 10% 19%)" }, // 乌哥利诺和他的孩子们
  42716: { r: 1.264, tint: "hsl(14 32% 19%)" }, // 药师佛佛会图
  42733: { r: 0.750, tint: "hsl(44 42% 15%)" }, // 弥勒佛立像
  42725: { r: 0.750, tint: "hsl(28 30% 17%)" }, // 观音菩萨坐像
  449537: { r: 0.675, tint: "hsl(212 52% 18%)" }, // 米哈拉布(礼拜龛)
  452102: { r: 0.749, tint: "hsl(350 42% 17%)" }, // 大马士革厅
  11417: { r: 1.707, tint: "hsl(205 22% 18%)" }, // 华盛顿横渡特拉华河
  10481: { r: 1.815, tint: "hsl(88 26% 15%)" }, // 安第斯山之心
  12127: { r: 0.584, tint: "hsl(330 16% 14%)" }, // X 夫人(皮埃尔·高特罗夫人)
  11122: { r: 1.622, tint: "hsl(184 42% 14%)" }, // 湾流
  437394: { r: 0.949, tint: "hsl(26 42% 12%)" }, // 亚里士多德与荷马半身像
  437397: { r: 0.824, tint: "hsl(20 40% 13%)" }, // 自画像
  437881: { r: 0.889, tint: "hsl(218 45% 17%)" }, // 持水壶的少女
  435809: { r: 1.357, tint: "hsl(40 48% 15%)" }, // 收割者
  436105: { r: 1.501, tint: "hsl(210 16% 16%)" }, // 苏格拉底之死
  437869: { r: 0.864, tint: "hsl(80 10% 14%)" }, // 胡安·德·帕雷哈像
  435844: { r: 1.288, tint: "hsl(2 44% 18%)" }, // 音乐家们
  436838: { r: 1.210, tint: "hsl(12 46% 18%)" }, // 算命者
  437826: { r: 1.237, tint: "hsl(22 44% 15%)" }, // 维纳斯与阿多尼斯
  436535: { r: 1.256, tint: "hsl(150 30% 15%)" }, // 有柏树的麦田
  436532: { r: 0.803, tint: "hsl(212 34% 20%)" }, // 戴草帽的自画像
  438817: { r: 0.928, tint: "hsl(162 24% 16%)" }, // 舞蹈课
  435868: { r: 1.256, tint: "hsl(208 34% 18%)" }, // 玩纸牌的人
  438821: { r: 0.787, tint: "hsl(345 40% 18%)" }, // 我们向你致敬,玛利亚
  438815: { r: 1.230, tint: "hsl(210 26% 16%)" }, // 夏庞蒂埃夫人和她的孩子们
  435621: { r: 1.105, tint: "hsl(105 22% 14%)" }, // 圣女贞德
};

export const NEUTRAL_TINT = "hsl(140 8% 12%)";
const TINT_ONLY: Record<number, string> = {
  437133: "hsl(204 48% 20%)",
  488978: "hsl(30 12% 14%)",
  488221: "hsl(16 34% 15%)",
};
export const tintOf = (id: number) => ART[id]?.tint ?? TINT_ONLY[id] ?? NEUTRAL_TINT;

// Where to aim when an image is cropped to a tall or wide box (CSS object-position).
const POS: Record<number, string> = {
  437881: "42% 40%",
  435809: "78% 60%",
  436532: "50% 25%",
  544227: "62% 60%",
  11122: "55% 50%",
  12127: "50% 22%",
  42725: "50% 20%",
  42733: "50% 12%",
  318622: "50% 40%",
  449537: "50% 55%",
  437869: "50% 25%",
  437397: "50% 25%",
  437394: "62% 25%",
  435621: "66% 40%",
  438821: "85% 30%",
  438815: "60% 35%",
  436535: "80% 50%",
  547802: "45% 45%",
};
export const posOf = (id: number) => POS[id] ?? "50% 35%";

// Tall-crop-friendly works that take turns on the home screen.
export const HERO_IDS = [437881, 436532, 547802, 435809, 544227, 12127, 436535, 42725, 449537, 438817, 318622, 435868];

// The Met serves the same file name in several sizes.
export const fullSize = (img: string) => img.replace("/web-large/", "/original/");
