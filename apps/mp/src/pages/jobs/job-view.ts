export const quickFilters = ['全部', '附近', '最新'] as const;

export function getQuickFilterToast(filter: string) {
  return `${filter}排序功能准备中`;
}

export function getSelectedFilterCountText(count: number) {
  return count ? ` ${count}` : '';
}
