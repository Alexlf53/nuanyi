import {
  InterviewStatus,
  interviewStatusLabelMap,
  interviewStatusMeta,
  type StatusTone,
} from '@nuanyi/shared-kernel';

import type {
  InterviewActionDescriptor,
  InterviewApiFieldGapPolicy,
  InterviewMethod,
  InterviewStatusPresentation,
} from './interview-contract';

export const interviewMethodOptions: Array<{ value: InterviewMethod; label: string }> = [
  { value: 'video', label: '线上面试' },
  { value: 'onsite', label: '现场面试' },
  { value: 'phone', label: '电话面试' },
];

const interviewApiFieldGapPolicy: InterviewApiFieldGapPolicy = {
  roundLabelFallback: '未填写',
  ownerLabelFallback: '企业招聘负责人',
  interviewerLabelFallback: '未填写',
  interviewerPhoneFallback: '未填写',
  companyLabelFallback: '未填写',
  contactLabelFallback: '未填写',
  contactPhoneFallback: '未填写',
  methodFilterSource: 'adapter_post_filter',
};

export function getInterviewApiFieldGapPolicy(): InterviewApiFieldGapPolicy {
  return interviewApiFieldGapPolicy;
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
    case InterviewStatus.Accepted:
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
    case InterviewStatus.Rejected:
      return [
        buildEnabledInterviewAction({
          key: 'reinvite',
          label: '再次邀约',
          type: 'primary',
        }),
      ];
    default:
      return [];
  }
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
