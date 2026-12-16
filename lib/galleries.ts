// Schematic map of The Met Fifth Avenue building.
// Not the official map: zones are approximate, keyed on public gallery numbers.
// Orientation: Fifth Avenue (main entrance) at the bottom, north to the right.

export type Floor = 1 | 2;

export type Zone = {
  id: string;
  floor: Floor;
  name: string; // Chinese
  en: string;
  ranges: [number, number][];
  rect: [number, number, number, number]; // x, y, w, h in a 420 x 300 canvas
  color: string;
};

export const ZONES: Zone[] = [
  // ---------- Floor 1 ----------
  { id: "f1-hall", floor: 1, name: "大厅 · 正门", en: "Great Hall", ranges: [], rect: [175, 238, 70, 50], color: "#e9dfcf" },
  { id: "f1-egypt", floor: 1, name: "古埃及艺术", en: "Egyptian Art", ranges: [[100, 130], [132, 138]], rect: [250, 180, 110, 108], color: "#ead9b8" },
  { id: "f1-dendur", floor: 1, name: "丹铎神庙", en: "Temple of Dendur", ranges: [[131, 131]], rect: [365, 120, 50, 168], color: "#e3cfa6" },
  { id: "f1-american", floor: 1, name: "美国馆 (一层)", en: "American Wing", ranges: [[700, 746]], rect: [250, 12, 165, 102], color: "#d9e2d0" },
  { id: "f1-arms", floor: 1, name: "武器与盔甲", en: "Arms and Armor", ranges: [[370, 382]], rect: [250, 118, 110, 58], color: "#d3d6dc" },
  { id: "f1-medieval", floor: 1, name: "中世纪艺术", en: "Medieval Art", ranges: [[300, 309]], rect: [165, 180, 80, 54], color: "#dcd3e3" },
  { id: "f1-eurosculpt", floor: 1, name: "欧洲雕塑与装饰艺术", en: "European Sculpture & Decorative Arts", ranges: [[500, 556]], rect: [95, 118, 150, 58], color: "#efe1d6" },
  { id: "f1-lehman", floor: 1, name: "罗伯特·雷曼收藏", en: "Robert Lehman Collection", ranges: [[950, 964]], rect: [150, 12, 95, 102], color: "#eadcc9" },
  { id: "f1-greek", floor: 1, name: "古希腊与古罗马", en: "Greek and Roman Art", ranges: [[150, 169]], rect: [55, 180, 105, 108], color: "#dce6ea" },
  { id: "f1-rock", floor: 1, name: "非洲 · 大洋洲 · 古代美洲", en: "Africa, Oceania, Ancient Americas", ranges: [[340, 362]], rect: [5, 100, 85, 76], color: "#e6d6c8" },
  { id: "f1-modern", floor: 1, name: "现当代艺术 (一层)", en: "Modern and Contemporary", ranges: [[900, 919]], rect: [5, 12, 140, 84], color: "#e2e2e2" },

  // ---------- Floor 2 ----------
  { id: "f2-balcony", floor: 2, name: "大厅回廊", en: "Great Hall Balcony", ranges: [], rect: [175, 238, 70, 50], color: "#e9dfcf" },
  { id: "f2-asian", floor: 2, name: "亚洲艺术", en: "Asian Art", ranges: [[200, 253]], rect: [250, 180, 165, 108], color: "#ecd9cf" },
  { id: "f2-europaint", floor: 2, name: "欧洲绘画 1250–1800", en: "European Paintings", ranges: [[600, 644]], rect: [150, 100, 95, 134], color: "#efe0c4" },
  { id: "f2-euro19", floor: 2, name: "19 世纪与 20 世纪初欧洲绘画", en: "19th- and Early 20th-Century European Paintings", ranges: [[800, 830], [850, 852]], rect: [40, 100, 106, 76], color: "#f0e6cf" },
  { id: "f2-neareast", floor: 2, name: "古代近东", en: "Ancient Near Eastern Art", ranges: [[400, 406]], rect: [105, 238, 66, 50], color: "#e6dccb" },
  { id: "f2-islamic", floor: 2, name: "伊斯兰艺术", en: "Islamic Art", ranges: [[450, 464]], rect: [5, 180, 96, 108], color: "#d6e4df" },
  { id: "f2-cypriot", floor: 2, name: "塞浦路斯与希腊罗马 (二层)", en: "Cypriot Art", ranges: [[170, 176]], rect: [105, 180, 41, 54], color: "#dce6ea" },
  { id: "f2-american", floor: 2, name: "美国馆 (二层 · 绘画)", en: "American Wing", ranges: [[747, 774]], rect: [250, 12, 165, 164], color: "#d9e2d0" },
  { id: "f2-modern", floor: 2, name: "现当代艺术 (二层)", en: "Modern and Contemporary", ranges: [[899, 899], [920, 929], [965, 969]], rect: [5, 12, 141, 84], color: "#e2e2e2" },
  { id: "f2-music", floor: 2, name: "乐器 · 素描版画", en: "Musical Instruments, Drawings & Prints", ranges: [[680, 699]], rect: [150, 12, 95, 84], color: "#e5dfd3" },
];

export function zoneForGallery(gallery: string | number | undefined | null): Zone | undefined {
  const n = typeof gallery === "number" ? gallery : parseInt(String(gallery ?? ""), 10);
  if (!Number.isFinite(n)) return undefined;
  return ZONES.find((z) => z.ranges.some(([a, b]) => n >= a && n <= b));
}

export function floorLabel(f: Floor) {
  return f === 1 ? "一层" : "二层";
}
