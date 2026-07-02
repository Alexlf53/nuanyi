import type { ProfileAction } from '@/types/models';

const largeActionValues: Record<string, string> = {
  'online-resume': '完善中',
  'attachment-resume': '1 份',
  expectations: '3 项',
  address: '杭州'
};

export function getLargeProfileActionValue(item: ProfileAction) {
  return largeActionValues[item.id] ?? '查看';
}
