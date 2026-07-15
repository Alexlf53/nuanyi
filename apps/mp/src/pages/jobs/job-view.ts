export const quickFilters = ['全部', '附近', '最新'] as const;

export function getQuickFilterToast(filter: string) {
  return `${filter}筛选暂不可用`;
}

export function getSelectedFilterCountText(count: number) {
  return count ? ` ${count}` : '';
}
