import { getNearbyJobDependencyState } from '@/adapters/address-adapter';

export const quickFilters = ['全部', '附近', '最新'] as const;

export function getQuickFilterToast(filter: string) {
  if (filter === '附近') {
    const dependency = getNearbyJobDependencyState();
    if (dependency.state === 'missing-address') {
      return '请先去住址管理维护常用住址，再查看附近职位';
    }

    if (dependency.state === 'missing-coordinates') {
      return '当前住址缺少有效经纬度，附近职位暂不可用';
    }

    return '附近排序稍后开放，当前职位列表不会改变';
  }

  return `${filter}筛选稍后开放，当前职位列表不会改变`;
}

export function getSelectedFilterCountText(count: number) {
  return count ? ` ${count}` : '';
}
