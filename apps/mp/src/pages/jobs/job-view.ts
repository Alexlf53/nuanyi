export const quickFilters = ['全部', '附近', '最新'] as const;

export function getQuickFilterToast(filter: string) {
  return `${filter}筛选稍后开放，当前职位列表不会改变`;
}

export function getSelectedFilterCountText(count: number) {
  return count ? ` ${count}` : '';
}
