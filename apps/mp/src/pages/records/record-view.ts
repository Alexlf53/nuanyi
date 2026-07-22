export const recordTabs = ['全部', '我看过', '投递', '面试'] as const;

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

export function formatRecordMonth(range: { startDate?: string }) {
  const value = range.startDate;
  if (!value) return '';
  const [year, month] = value.split('-');
  return year && month ? `${year}年${Number(month)}月` : '';
}

function formatRecordDate(value: string) {
  const [year, month, day] = value.split('-');
  return year && month && day ? `${year}年${Number(month)}月${Number(day)}日` : value;
}

export function formatRecordDateRange(range: { startDate?: string; endDate?: string }) {
  const currentMonth = getCurrentMonthDateRange();
  if (range.startDate === currentMonth.startDate && range.endDate === currentMonth.endDate) {
    return formatRecordMonth(range);
  }

  if (range.startDate && range.endDate) {
    return `${formatRecordDate(range.startDate)} 至 ${formatRecordDate(range.endDate)}`;
  }

  if (range.startDate) return `${formatRecordDate(range.startDate)} 起`;
  if (range.endDate) return `截至 ${formatRecordDate(range.endDate)}`;
  return formatRecordMonth(currentMonth);
}

export function isValidRecordDateRange(range: { startDate?: string; endDate?: string }) {
  return !(range.startDate && range.endDate) || range.startDate <= range.endDate;
}

export function getApplicationDetailUrl(applicationId: string, focus?: 'interview') {
  return `/pages/applications/detail?id=${applicationId}${focus === 'interview' ? '&focus=interview' : ''}`;
}
