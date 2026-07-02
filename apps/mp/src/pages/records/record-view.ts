export const recordTabs = ['全部', '我看过', '投递', '面试'] as const;

export type RecordTab = (typeof recordTabs)[number];

export function getApplicationDetailUrl(applicationId: string, focus?: 'interview') {
  return `/pages/applications/detail?id=${applicationId}${focus === 'interview' ? '&focus=interview' : ''}`;
}
