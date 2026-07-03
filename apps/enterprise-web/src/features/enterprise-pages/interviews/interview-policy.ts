import {
  InterviewStatus,
  interviewStatusLabelMap,
  interviewStatusMeta,
  type StatusTone,
} from '@nuanyi/shared-kernel';

import type {
  ExecutableInterviewActionKey,
  InterviewActionDescriptor,
  InterviewActionKey,
  InterviewApiFieldGapPolicy,
  InterviewMethod,
  InterviewRecord,
  InterviewReinviteFormGapPolicy,
  InterviewStatusPresentation,
  InterviewSummaryMetric,
} from './interview-contract';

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

const interviewApiFieldGapPolicy: InterviewApiFieldGapPolicy = {
  roundLabelFallback: '待补充',
  ownerLabelFallback: '企业招聘负责人',
  interviewerLabelFallback: '待补充',
  interviewerPhoneFallback: '待补充',
  companyLabelFallback: '企业信息待补充',
  locationLabelFallback: '待补充',
  contactLabelFallback: '待补充',
  contactPhoneFallback: '待补充',
  methodFilterSource: 'adapter_post_filter',
};

const interviewReinviteFormGapPolicy: InterviewReinviteFormGapPolicy = {
  mode: 'minimal_api_compatible',
  summary: '再次邀约当前走最小 API 兼容；若需重新填写面试安排，等待后续契约收口。',
  specPath: 'docs/tasks/enterprise-web/interview-reinvite-form-gap-spec.md',
};

export function getInterviewApiFieldGapPolicy(): InterviewApiFieldGapPolicy {
  return interviewApiFieldGapPolicy;
}

export function getInterviewReinviteFormGapPolicy(): InterviewReinviteFormGapPolicy {
  return interviewReinviteFormGapPolicy;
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
          disabled: false,
          disabledReason: '',
        },
      ];
    case InterviewStatus.Accepted:
      return [
        {
          key: 'mark_pending_interview',
          label: '转待面试',
          disabled: false,
          disabledReason: '',
          type: 'primary',
        },
      ];
    case InterviewStatus.PendingInterview:
      return [
        {
          key: 'mark_completed',
          label: '标记已完成',
          disabled: false,
          disabledReason: '',
          type: 'primary',
        },
      ];
    case InterviewStatus.Completed:
      return [
        {
          key: 'mark_passed',
          label: '面试通过',
          disabled: false,
          disabledReason: '',
          type: 'primary',
        },
        {
          key: 'mark_not_passed',
          label: '暂未通过',
          disabled: false,
          disabledReason: '',
          danger: true,
        },
      ];
    default:
      if (isReinvitableInterviewStatus(status)) {
        return [
          {
            key: 'reinvite',
            label: '再次邀约',
            disabled: false,
            disabledReason: '',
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

export function isExecutableInterviewActionKey(actionKey: InterviewActionKey): actionKey is ExecutableInterviewActionKey {
  return actionKey !== 'wait_confirmation';
}

function toAntdTagColor(tone: StatusTone): string {
  switch (tone) {
    case 'info':
      return 'blue';
    case 'success':
      return 'green';
    case 'warning':
      return 'gold';
    case 'danger':
      return 'red';
    default:
      return 'default';
  }
}

function toAntdBadgeStatus(
  tone: StatusTone,
): 'success' | 'processing' | 'default' | 'error' | 'warning' {
  switch (tone) {
    case 'info':
      return 'processing';
    case 'success':
      return 'success';
    case 'warning':
      return 'warning';
    case 'danger':
      return 'error';
    default:
      return 'default';
  }
}

function isInterviewScheduledToday(scheduledAt: string): boolean {
  return scheduledAt.startsWith(getCurrentLocalDate());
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
