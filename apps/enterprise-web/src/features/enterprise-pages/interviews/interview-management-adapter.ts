import {
  InterviewStatus,
  interviewStatusLabelMap,
  interviewStatusMeta,
  type StatusTone,
} from '@nuanyi/shared-kernel';

export type InterviewMethod = 'video' | 'onsite' | 'phone';

export interface InterviewListQuery {
  keyword?: string;
  status?: InterviewStatus | 'all';
  method?: InterviewMethod | 'all';
}

export interface InterviewRecord {
  interviewId: string;
  candidateName: string;
  jobTitle: string;
  method: InterviewMethod;
  scheduledAt: string;
  status: InterviewStatus;
  owner: string;
  round: string;
}

export interface InterviewActionDescriptor {
  key:
    | 'wait_confirmation'
    | 'cancel_invitation'
    | 'mark_pending_interview'
    | 'mark_completed'
    | 'mark_passed'
    | 'mark_not_passed'
    | 'reinvite';
  label: string;
  disabled: boolean;
  disabledReason: string;
  type?: 'default' | 'primary';
}

export interface InterviewStatusPresentation {
  label: string;
  description: string;
  tone: StatusTone;
  tagColor: string;
  badgeStatus: 'success' | 'processing' | 'default' | 'error' | 'warning';
}

export interface InterviewSummaryMetric {
  key: 'today' | 'pending_confirmation' | 'pending_interview' | 'reinvitable';
  title: string;
  value: number;
  suffix: string;
}

export interface InterviewTimelineItem {
  key: string;
  status: InterviewStatus;
  content: string;
}

const interviewStatuses = Object.values(InterviewStatus) as InterviewStatus[];

export const interviewStatusOptions = interviewStatuses.map((status) => ({
  value: status,
  label: interviewStatusLabelMap[status],
}));

export const interviewMethodOptions: Array<{ value: InterviewMethod; label: string }> = [
  { value: 'video', label: '线上视频' },
  { value: 'onsite', label: '到店面试' },
  { value: 'phone', label: '电话沟通' },
];

const reinvitableInterviewStatuses = new Set<InterviewStatus>([
  InterviewStatus.Rejected,
  InterviewStatus.Cancelled,
  InterviewStatus.Expired,
  InterviewStatus.Passed,
  InterviewStatus.NotPassed,
]);

const mockInterviewRecords: InterviewRecord[] = [
  {
    interviewId: 'interview-20260702-001',
    candidateName: '李明',
    jobTitle: '客服专员',
    method: 'video',
    scheduledAt: formatMockInterviewDate(0, '09:30'),
    status: InterviewStatus.PendingConfirmation,
    owner: '企业 HR',
    round: '第一轮',
  },
  {
    interviewId: 'interview-20260702-002',
    candidateName: '王珊',
    jobTitle: '仓储文员',
    method: 'onsite',
    scheduledAt: formatMockInterviewDate(0, '11:00'),
    status: InterviewStatus.Accepted,
    owner: '企业管理员',
    round: '第一轮',
  },
  {
    interviewId: 'interview-20260702-003',
    candidateName: '赵晨',
    jobTitle: '数据录入',
    method: 'video',
    scheduledAt: formatMockInterviewDate(0, '14:30'),
    status: InterviewStatus.PendingInterview,
    owner: '企业 HR',
    round: '第二轮',
  },
  {
    interviewId: 'interview-20260702-004',
    candidateName: '陈雨',
    jobTitle: '行政助理',
    method: 'phone',
    scheduledAt: formatMockInterviewDate(-1, '15:30'),
    status: InterviewStatus.Completed,
    owner: '企业 HR',
    round: '第一轮',
  },
  {
    interviewId: 'interview-20260702-005',
    candidateName: '刘洋',
    jobTitle: '门店接待',
    method: 'onsite',
    scheduledAt: formatMockInterviewDate(-1, '10:00'),
    status: InterviewStatus.Rejected,
    owner: '企业管理员',
    round: '第一轮',
  },
  {
    interviewId: 'interview-20260702-006',
    candidateName: '周敏',
    jobTitle: '电商运营',
    method: 'video',
    scheduledAt: formatMockInterviewDate(-2, '16:30'),
    status: InterviewStatus.Cancelled,
    owner: '企业 HR',
    round: '第二轮',
  },
  {
    interviewId: 'interview-20260702-007',
    candidateName: '孙宁',
    jobTitle: '文员',
    method: 'phone',
    scheduledAt: formatMockInterviewDate(-2, '13:00'),
    status: InterviewStatus.Expired,
    owner: '企业 HR',
    round: '第一轮',
  },
  {
    interviewId: 'interview-20260702-008',
    candidateName: '何静',
    jobTitle: '品控专员',
    method: 'onsite',
    scheduledAt: formatMockInterviewDate(-3, '14:00'),
    status: InterviewStatus.Passed,
    owner: '企业管理员',
    round: '第三轮',
  },
  {
    interviewId: 'interview-20260702-009',
    candidateName: '顾帆',
    jobTitle: '订单处理',
    method: 'video',
    scheduledAt: formatMockInterviewDate(-3, '09:00'),
    status: InterviewStatus.NotPassed,
    owner: '企业 HR',
    round: '第二轮',
  },
];

export const interviewRecentTimelineItems: InterviewTimelineItem[] = [
  {
    key: 'timeline-1',
    status: InterviewStatus.PendingConfirmation,
    content: '李明的面试邀约已发出，当前状态为待确认。',
  },
  {
    key: 'timeline-2',
    status: InterviewStatus.PendingInterview,
    content: '赵晨已接受面试邀约，当前状态为待面试。',
  },
  {
    key: 'timeline-3',
    status: InterviewStatus.Completed,
    content: '陈雨本轮面试已完成，等待录入面试结果。',
  },
];

export function listInterviewRecords(query: InterviewListQuery = {}): InterviewRecord[] {
  const keyword = query.keyword?.trim();

  return mockInterviewRecords.filter((record) => {
    const matchesKeyword = keyword
      ? [record.candidateName, record.jobTitle, record.owner].some((value) => value.includes(keyword))
      : true;
    const matchesStatus = query.status && query.status !== 'all' ? record.status === query.status : true;
    const matchesMethod = query.method && query.method !== 'all' ? record.method === query.method : true;

    return matchesKeyword && matchesStatus && matchesMethod;
  });
}

export function getInterviewStatusPresentation(status: InterviewStatus): InterviewStatusPresentation {
  const meta = interviewStatusMeta[status];
  return {
    label: meta.label,
    description: meta.description,
    tone: meta.tone,
    tagColor: toAntdTagColor(meta.tone),
    badgeStatus: toAntdBadgeStatus(meta.tone),
  };
}

export function getInterviewMethodLabel(method: InterviewMethod): string {
  return interviewMethodOptions.find((item) => item.value === method)?.label ?? '未知方式';
}

export function getInterviewActionDescriptors(status: InterviewStatus): InterviewActionDescriptor[] {
  switch (status) {
    case InterviewStatus.PendingConfirmation:
      return [
        {
          key: 'wait_confirmation',
          label: '等待确认',
          disabled: true,
          disabledReason: '等待求职者确认',
        },
        {
          key: 'cancel_invitation',
          label: '取消邀约',
          disabled: true,
          disabledReason: '待 API 接入',
        },
      ];
    case InterviewStatus.Accepted:
      return [
        {
          key: 'mark_pending_interview',
          label: '转待面试',
          disabled: true,
          disabledReason: '待 API 接入',
        },
      ];
    case InterviewStatus.PendingInterview:
      return [
        {
          key: 'mark_completed',
          label: '标记已完成',
          disabled: true,
          disabledReason: '待 API 接入',
        },
      ];
    case InterviewStatus.Completed:
      return [
        {
          key: 'mark_passed',
          label: '面试通过',
          disabled: true,
          disabledReason: '待 API 接入',
          type: 'primary',
        },
        {
          key: 'mark_not_passed',
          label: '暂未通过',
          disabled: true,
          disabledReason: '待 API 接入',
        },
      ];
    default:
      if (isReinvitableInterviewStatus(status)) {
        return [
          {
            key: 'reinvite',
            label: '再次邀约',
            disabled: true,
            disabledReason: '待 API 接入',
            type: 'primary',
          },
        ];
      }

      return [];
  }
}

export function getInterviewSummaryMetrics(records: InterviewRecord[]): InterviewSummaryMetric[] {
  return [
    {
      key: 'today',
      title: '今日面试',
      value: records.filter((record) => isInterviewScheduledToday(record.scheduledAt)).length,
      suffix: '场',
    },
    {
      key: 'pending_confirmation',
      title: '待确认',
      value: records.filter((record) => record.status === InterviewStatus.PendingConfirmation).length,
      suffix: '场',
    },
    {
      key: 'pending_interview',
      title: '待面试',
      value: records.filter((record) => record.status === InterviewStatus.PendingInterview).length,
      suffix: '场',
    },
    {
      key: 'reinvitable',
      title: '可再次邀约',
      value: records.filter((record) => isReinvitableInterviewStatus(record.status)).length,
      suffix: '场',
    },
  ];
}

export function getTodayInterviewAgenda(records: InterviewRecord[]): InterviewRecord[] {
  return records.filter((record) => isInterviewScheduledToday(record.scheduledAt)).slice(0, 3);
}

export function isReinvitableInterviewStatus(status: InterviewStatus): boolean {
  return reinvitableInterviewStatuses.has(status);
}

function toAntdTagColor(tone: StatusTone): string {
  const colorMap: Record<StatusTone, string> = {
    default: 'default',
    info: 'processing',
    success: 'success',
    warning: 'warning',
    danger: 'error',
    muted: 'default',
  };

  return colorMap[tone];
}

function toAntdBadgeStatus(
  tone: StatusTone,
): 'success' | 'processing' | 'default' | 'error' | 'warning' {
  const statusMap: Record<StatusTone, 'success' | 'processing' | 'default' | 'error' | 'warning'> = {
    default: 'default',
    info: 'processing',
    success: 'success',
    warning: 'warning',
    danger: 'error',
    muted: 'default',
  };

  return statusMap[tone];
}

function isInterviewScheduledToday(scheduledAt: string): boolean {
  return scheduledAt.startsWith(getCurrentLocalDate());
}

function formatMockInterviewDate(dayOffset: number, time: string): string {
  const date = new Date();
  date.setDate(date.getDate() + dayOffset);
  return `${formatDate(date)} ${time}`;
}

function getCurrentLocalDate(): string {
  return formatDate(new Date());
}

function formatDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}
