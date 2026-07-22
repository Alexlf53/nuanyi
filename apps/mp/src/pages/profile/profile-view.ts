import type { ProfileAction, ProfileTodoSummary, ProfileTodoSummaryItem } from '@/types/models';

const largeActionValues: Record<string, string> = {
  'online-resume': '完善中',
  'attachment-resume': '1 份',
  expectations: '3 项',
  address: '杭州'
};

export function getLargeProfileActionValue(item: ProfileAction) {
  return largeActionValues[item.id] ?? '查看';
}

export function getProfileTodoItemValue(summary: ProfileTodoSummary, id: ProfileTodoSummaryItem['id']) {
  return summary.items.find((item) => item.id === id)?.value ?? '暂无';
}
