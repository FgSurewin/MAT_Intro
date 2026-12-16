// What the list on /works shows. Kept outside the component so that coming back from a work,
// or arriving from a home page shortcut, shows the right filter.
export const FILTERS = ["全部", "中国文物", "古埃及", "希腊罗马", "必看", "一层", "二层", "绘画", "雕塑", "古代文物", "工艺与装饰", "建筑与空间", "武器与盔甲", "收藏", "未看"] as const;
export type WorksFilter = (typeof FILTERS)[number];

export const worksView: { filter: WorksFilter; route: boolean } = { filter: "全部", route: false };

export function presetWorks(filter: WorksFilter, route = false) {
  worksView.filter = filter;
  worksView.route = route;
}
