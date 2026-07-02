import type { JobExpectation } from '@/types/models';

export const quickFilters = ['全部', '附近', '最新'] as const;

export function getExpectationAriaLabel(item: JobExpectation, index: number, total: number) {
  return `${item.title}，${index + 1}/${total}${item.isCurrent ? '，已选中' : ''}`;
}

export function getQuickFilterToast(filter: string) {
  return `${filter}排序待 API 参数接入`;
}

export function getSelectedFilterCountText(count: number) {
  return count ? ` ${count}` : '';
}
