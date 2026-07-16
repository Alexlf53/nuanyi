import type { ApplicationRecord } from '@/types/models';

export interface InterviewRecordGroup {
  key: string;
  title: string;
  items: ApplicationRecord[];
}

export function createInterviewGroups(items: ApplicationRecord[]): InterviewRecordGroup[] {
  return [
    { key: 'pending-confirmation', title: '待确认', items: items.filter((item) => item.interview?.status === 'pending_confirmation') },
    { key: 'pending-interview', title: '待面试', items: items.filter((item) => ['accepted', 'pending_interview', 'completed'].includes(item.interview?.status ?? '')) },
    { key: 'passed', title: '通过', items: items.filter((item) => item.interview?.status === 'passed') },
    { key: 'not-passed', title: '未通过', items: items.filter((item) => item.interview?.status === 'not_passed') },
    { key: 'exception', title: '异常', items: items.filter((item) => ['rejected', 'cancelled', 'expired'].includes(item.interview?.status ?? '')) },
  ].filter((group) => group.items.length > 0);
}
