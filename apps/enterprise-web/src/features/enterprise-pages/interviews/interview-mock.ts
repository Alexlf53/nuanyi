import { InterviewStatus, interviewStatusMeta } from '@nuanyi/shared-kernel';

import type {
  InterviewDetail,
  InterviewMethod,
  InterviewListQuery,
  InterviewRecord,
  InterviewResultFormValues,
  InterviewTimelineItem,
} from './interview-contract';

// Exit path: once enterprise interview list/detail API stabilizes owner/round/location/latest-note
// fields, remove these shell-preview fixtures and keep any remaining field-gap fallback inside
// interview-mapper.ts only.
export const mockInterviewDetails: InterviewDetail[] = [
  {
    interviewId: 'interview-20260702-001',
    candidateName: '李明',
    jobTitle: '客服专员',
    companyName: '暖益科技有限公司',
    owner: '企业 HR',
    interviewerName: '张婷',
    interviewerMobile: '138****2201',
    method: 'video',
    scheduledAt: formatMockInterviewDate(0, '09:30'),
    status: InterviewStatus.PendingConfirmation,
    round: '第一轮',
    locationLabel: '腾讯会议链接待发送',
    contactName: '张婷',
    contactPhone: '138****2201',
    remark: '请提前 10 分钟进入会议，准备自我介绍和客服案例。',
    statusDescription: interviewStatusMeta[InterviewStatus.PendingConfirmation].description,
    latestNote: '邀约已发出，等待求职者确认。',
    history: [
      {
        key: 'interview-20260702-001-history-1',
        status: InterviewStatus.PendingConfirmation,
        source: '企业',
        operator: '企业 HR',
        occurredAt: formatMockInterviewDate(-1, '18:20'),
        content: '企业已发出面试邀约，等待求职者确认。',
      },
    ],
  },
  {
    interviewId: 'interview-20260702-004',
    candidateName: '陈雨',
    jobTitle: '行政助理',
    companyName: '暖益科技有限公司',
    owner: '企业 HR',
    interviewerName: '蒋虹',
    interviewerMobile: '136****1028',
    method: 'phone',
    scheduledAt: formatMockInterviewDate(-1, '15:30'),
    status: InterviewStatus.Completed,
    round: '第一轮',
    locationLabel: '电话沟通',
    contactName: '蒋虹',
    contactPhone: '136****1028',
    remark: '已完成电话初筛，等待录入结果。',
    statusDescription: interviewStatusMeta[InterviewStatus.Completed].description,
    latestNote: '面试已完成，等待企业录入通过或暂未通过结果。',
    history: [
      {
        key: 'interview-20260702-004-history-1',
        status: InterviewStatus.PendingInterview,
        source: '求职者',
        operator: '求职者',
        occurredAt: formatMockInterviewDate(-2, '09:40'),
        content: '求职者已进入待面试状态。',
      },
      {
        key: 'interview-20260702-004-history-2',
        fromStatus: InterviewStatus.PendingInterview,
        status: InterviewStatus.Completed,
        source: '企业',
        operator: '企业 HR',
        occurredAt: formatMockInterviewDate(-1, '16:10'),
        content: '本轮面试已完成，等待录入结果。',
      },
    ],
  },
  {
    interviewId: 'interview-20260702-009',
    candidateName: '顾帆',
    jobTitle: '订单处理',
    companyName: '暖益科技有限公司',
    owner: '企业 HR',
    interviewerName: '宋怡',
    interviewerMobile: '131****7599',
    method: 'video',
    scheduledAt: formatMockInterviewDate(-3, '09:00'),
    status: InterviewStatus.NotPassed,
    round: '第二轮',
    locationLabel: '腾讯会议链接已关闭',
    contactName: '宋怡',
    contactPhone: '131****7599',
    remark: '本轮匹配度不足，暂未通过。',
    statusDescription: interviewStatusMeta[InterviewStatus.NotPassed].description,
    latestNote: '面试结果为暂未通过，可再次邀约。',
    history: [
      {
        key: 'interview-20260702-009-history-1',
        status: InterviewStatus.Completed,
        source: '企业',
        operator: '企业 HR',
        occurredAt: formatMockInterviewDate(-4, '11:10'),
        content: '本轮面试已完成。',
      },
      {
        key: 'interview-20260702-009-history-2',
        fromStatus: InterviewStatus.Completed,
        status: InterviewStatus.NotPassed,
        source: '企业',
        operator: '企业 HR',
        occurredAt: formatMockInterviewDate(-3, '10:00'),
        content: '企业已记录本轮面试暂未通过。',
      },
    ],
  },
];

export const interviewRecentTimelineItems: InterviewTimelineItem[] = mockInterviewDetails
  .flatMap((detail) => detail.history.slice(-1))
  .sort((left, right) => (right.occurredAt ?? '').localeCompare(left.occurredAt ?? ''))
  .slice(0, 3);

export async function listMockInterviewRecords(
  query: InterviewListQuery = {},
  matchesInterviewQuery: (record: InterviewRecord, query: InterviewListQuery) => boolean,
): Promise<InterviewRecord[]> {
  await waitForMockLatency();

  return mockInterviewDetails
    .map(toInterviewRecord)
    .filter((record) => matchesInterviewQuery(record, query));
}

export async function getMockInterviewDetail(interviewId: string): Promise<InterviewDetail> {
  await waitForMockLatency();

  const detail = findMockInterviewDetail(interviewId);
  if (!detail) {
    throw new Error('面试详情不存在');
  }

  return detail;
}

export function findMockInterviewDetail(interviewId: string): InterviewDetail | undefined {
  return mockInterviewDetails.find((item) => item.interviewId === interviewId);
}

export function toInterviewRecord(detail: InterviewDetail): InterviewRecord {
  const latestHistory = detail.history.at(-1);
  return {
    interviewId: detail.interviewId,
    candidateName: detail.candidateName,
    jobTitle: detail.jobTitle,
    method: detail.method,
    scheduledAt: detail.scheduledAt,
    locationSummary: detail.locationLabel,
    status: detail.status,
    statusSource: latestHistory?.source ?? '未记录',
    latestActionSummary: detail.latestNote,
    owner: detail.owner,
    round: detail.round,
  };
}

export function waitForMockLatency(): Promise<void> {
  return new Promise((resolve) => {
    setTimeout(resolve, 120);
  });
}

export async function executeMockInterviewAction(
  interviewId: string,
  actionKey: 'mark_completed' | 'mark_passed' | 'mark_not_passed',
  formValues?: InterviewResultFormValues,
): Promise<InterviewDetail> {
  await waitForMockLatency();

  const detail = findMockInterviewDetail(interviewId);
  if (!detail) {
    throw new Error('面试详情不存在');
  }

  if (actionKey === 'mark_completed') {
    detail.status = InterviewStatus.Completed;
    detail.statusDescription = interviewStatusMeta[InterviewStatus.Completed].description;
    detail.latestNote = '面试已完成，等待企业录入通过或暂未通过结果。';
    pushMockHistory(detail, InterviewStatus.Completed, formValues?.remark?.trim() || '本轮面试已完成，等待录入结果。');
    if (formValues?.remark?.trim()) {
      detail.remark = formValues.remark.trim();
    }
    return detail;
  }

  const nextStatus = actionKey === 'mark_passed' ? InterviewStatus.Passed : InterviewStatus.NotPassed;
  const nextRemark = formValues?.remark?.trim()
    || (nextStatus === InterviewStatus.Passed ? '企业已记录本轮面试通过。' : '企业已记录本轮面试暂未通过。');

  detail.status = nextStatus;
  detail.statusDescription = interviewStatusMeta[nextStatus].description;
  detail.remark = nextRemark;
  detail.latestNote = nextStatus === InterviewStatus.Passed ? '面试结果已记录为通过。' : '面试结果已记录为暂未通过，可再次邀约。';
  pushMockHistory(detail, nextStatus, nextRemark);

  return detail;
}

export function upsertMockInterviewFromInvitation(input: {
  deliveryId: string;
  candidateName: string;
  jobTitle: string;
  interviewerName: string;
  interviewerMobile: string;
  method: InterviewMethod;
  scheduledAt: string;
  locationLabel: string;
  remark?: string;
}): InterviewDetail {
  const interviewId = `interview-${input.deliveryId}`;
  const remark = input.remark?.trim() || '企业已发出面试邀约，等待求职者确认。';
  const existing = findMockInterviewDetail(interviewId);

  if (existing) {
    existing.candidateName = input.candidateName;
    existing.jobTitle = input.jobTitle;
    existing.method = input.method;
    existing.scheduledAt = input.scheduledAt;
    existing.locationLabel = input.locationLabel;
    existing.contactName = input.interviewerName;
    existing.contactPhone = input.interviewerMobile;
    existing.interviewerName = input.interviewerName;
    existing.interviewerMobile = input.interviewerMobile;
    existing.status = InterviewStatus.PendingConfirmation;
    existing.statusDescription = interviewStatusMeta[InterviewStatus.PendingConfirmation].description;
    existing.remark = remark;
    existing.latestNote = '邀约已发出，等待求职者确认。';
    pushMockHistory(existing, InterviewStatus.PendingConfirmation, remark);
    return existing;
  }

  const detail: InterviewDetail = {
    interviewId,
    candidateName: input.candidateName,
    jobTitle: input.jobTitle,
    companyName: '暖益科技有限公司',
    owner: '企业 HR',
    interviewerName: input.interviewerName,
    interviewerMobile: input.interviewerMobile,
    method: input.method,
    scheduledAt: input.scheduledAt,
    status: InterviewStatus.PendingConfirmation,
    round: '第一轮',
    locationLabel: input.locationLabel,
    contactName: input.interviewerName,
    contactPhone: input.interviewerMobile,
    remark,
    statusDescription: interviewStatusMeta[InterviewStatus.PendingConfirmation].description,
    latestNote: '邀约已发出，等待求职者确认。',
    history: [
      {
        key: `${interviewId}-history-1`,
        status: InterviewStatus.PendingConfirmation,
        source: '企业',
        operator: '企业 HR',
        occurredAt: formatMockInterviewDate(0, formatNowTime()),
        content: remark,
      },
    ],
  };
  mockInterviewDetails.unshift(detail);
  return detail;
}

function pushMockHistory(detail: InterviewDetail, status: InterviewStatus, content: string) {
  detail.history = [
    ...detail.history,
    {
      key: `${detail.interviewId}-history-${detail.history.length + 1}`,
      fromStatus: detail.history.at(-1)?.status,
      status,
      source: '企业',
      operator: '企业 HR',
      occurredAt: formatMockInterviewDate(0, formatNowTime()),
      content,
    },
  ];
}

function formatMockInterviewDate(dayOffset: number, time: string): string {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  return `${formatDate(date)} ${time}`;
}

function formatNowTime(): string {
  const now = new Date();
  const hours = String(now.getHours()).padStart(2, '0');
  const minutes = String(now.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
