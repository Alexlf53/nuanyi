export const recordTabs = ['全部', '投递', '面试'] as const;

export type RecordTab = (typeof recordTabs)[number];

export function getCurrentMonthDateRange(now = new Date()) {
  const year = now.getFullYear();
  const month = now.getMonth();
  const pad = (value: number) => String(value).padStart(2, '0');
  const lastDay = new Date(year, month + 1, 0).getDate();
  return {
    startDate: `${year}-${pad(month + 1)}-01`,
    endDate: `${year}-${pad(month + 1)}-${pad(lastDay)}`,
  };
}

export function getMonthDateRange(value: string) {
  const [year, month] = value.split('-').map(Number);
  return getCurrentMonthDateRange(new Date(year, month - 1, 1));
}

export function formatRecordMonth(range: { startDate?: string }) {
  const value = range.startDate;
  if (!value) return '';
  const [year, month] = value.split('-');
  return year && month ? `${year}年${Number(month)}月` : '';
}

export function getApplicationDetailUrl(applicationId: string, focus?: 'interview') {
  return `/subpackages/applications/detail?id=${applicationId}${focus === 'interview' ? '&focus=interview' : ''}`;
}
