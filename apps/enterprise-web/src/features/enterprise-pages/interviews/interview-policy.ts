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

export const interviewStatusOptions: Array<{ value: 'pending_confirmation' | 'pending_interview' | 'passed' | 'not_passed' | 'exception'; label: string }> = [
  { value: 'pending_confirmation', label: '待确认' },
  { value: 'pending_interview', label: '待面试' },
  { value: 'passed', label: '通过' },
  { value: 'not_passed', label: '未通过' },
  { value: 'exception', label: '异常' },
];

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
  roundLabelFallback: '待 API 返回',
  ownerLabelFallback: '企业招聘负责人',
  interviewerLabelFallback: '未填写',
  interviewerPhoneFallback: '待 API 返回',
  companyLabelFallback: '待 API 返回',
  locationLabelFallback: '待 API 返回',
  contactLabelFallback: '未填写',
  contactPhoneFallback: '待 API 返回',
  methodFilterSource: 'adapter_post_filter',
};

const interviewReinviteFormGapPolicy: InterviewReinviteFormGapPolicy = {
  mode: 'minimal_api_compatible',
  summary: '再次邀约会沿用当前面试基础信息；如需重新填写面试安排，请等待后续功能开放。',
  specPath: 'docs/tasks/enterprise-web/interview-reinvite-form-gap-spec.md',
};

export function getInterviewApiFieldGapPolicy(): InterviewApiFieldGapPolicy {
  return interviewApiFieldGapPolicy;
}

export function getInterviewReinviteFormGapPolicy(): InterviewReinviteFormGapPolicy {
  return interviewReinviteFormGapPolicy;
}

export function getInterviewStatusPresentation(status: InterviewStatus): InterviewStatusPresentation {
  const meta = resolveInterviewDisplayMeta(status);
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
        buildEnabledInterviewAction({
          key: 'cancel_invitation',
          label: '取消面试',
          danger: true,
        }),
        buildDisabledInterviewAction({
          key: 'wait_confirmation',
          label: '等待确认',
          disabledReason: '等待求职者确认',
        }),
      ];
    case InterviewStatus.Accepted:
    case InterviewStatus.PendingInterview:
    case InterviewStatus.Completed:
      return [
        buildEnabledInterviewAction({
          key: 'cancel_invitation',
          label: '取消面试',
          danger: true,
        }),
        buildEnabledInterviewAction({
          key: 'mark_passed',
          label: '面试通过',
          type: 'primary',
        }),
        buildEnabledInterviewAction({
          key: 'mark_not_passed',
          label: '暂未通过',
          danger: true,
        }),
      ];
    default:
      if (isReinvitableInterviewStatus(status)) {
        return [
          buildEnabledInterviewAction({
            key: 'reinvite',
            label: '再次邀约',
            type: 'primary',
          }),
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
      value: records.filter((record) => isPendingInterviewDisplayStatus(record.status)).length,
      suffix: '场',
    },
    {
      key: 'passed',
      title: '通过',
      value: records.filter((record) => record.status === InterviewStatus.Passed).length,
      suffix: '场',
    },
    {
      key: 'not_passed',
      title: '未通过',
      value: records.filter((record) => record.status === InterviewStatus.NotPassed).length,
      suffix: '场',
    },
    {
      key: 'exception',
      title: '异常',
      value: records.filter((record) => isExceptionInterviewStatus(record.status)).length,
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

export function isPendingInterviewDisplayStatus(status: InterviewStatus): boolean {
  return status === InterviewStatus.Accepted
    || status === InterviewStatus.PendingInterview
    || status === InterviewStatus.Completed;
}

export function isExceptionInterviewStatus(status: InterviewStatus): boolean {
  return status === InterviewStatus.Rejected
    || status === InterviewStatus.Cancelled
    || status === InterviewStatus.Expired;
}

export function isExecutableInterviewActionKey(actionKey: InterviewActionKey): actionKey is ExecutableInterviewActionKey {
  return actionKey !== 'wait_confirmation';
}

function buildEnabledInterviewAction(
  action: Omit<InterviewActionDescriptor, 'disabled' | 'disabledReason'>,
): InterviewActionDescriptor {
  return {
    ...action,
    disabled: false,
    disabledReason: '',
  };
}

function buildDisabledInterviewAction(
  action: Omit<InterviewActionDescriptor, 'disabled'>,
): InterviewActionDescriptor {
  return {
    ...action,
    disabled: true,
  };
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

function resolveInterviewDisplayMeta(status: InterviewStatus) {
  if (status === InterviewStatus.Accepted || status === InterviewStatus.PendingInterview || status === InterviewStatus.Completed) {
    return {
      ...interviewStatusMeta[InterviewStatus.PendingInterview],
      label: '待面试',
      description: status === InterviewStatus.Completed ? '待记录面试结果。' : interviewStatusMeta[InterviewStatus.PendingInterview].description,
    };
  }

  if (status === InterviewStatus.Rejected || status === InterviewStatus.Cancelled || status === InterviewStatus.Expired) {
    return {
      ...interviewStatusMeta[InterviewStatus.Rejected],
      label: '异常',
      description: '当前面试未正常进入后续流程。',
    };
  }

  if (status === InterviewStatus.NotPassed) {
    return {
      ...interviewStatusMeta[InterviewStatus.NotPassed],
      label: '未通过',
    };
  }

  return interviewStatusMeta[status];
}
