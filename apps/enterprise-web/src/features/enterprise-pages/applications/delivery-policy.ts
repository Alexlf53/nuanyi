import {
  ApplicationStatus,
  applicationStatusMeta,
  InterviewStatus,
} from '@nuanyi/shared-kernel';

import type {
  DeliveryActionState,
  DeliveryActionType,
  DeliveryRecordInterviewState,
  DeliveryStatus,
  VisibleDeliveryStatus,
} from './delivery-contract';

export const deliveryResumeFieldLabels = {
  resumeEducation: '最高学历',
  resumeExperience: '工作年限',
} as const;

export const deliveryStatusMeta: Record<VisibleDeliveryStatus, { label: string; color: string }> = {
  [ApplicationStatus.Submitted]: { label: applicationStatusMeta[ApplicationStatus.Submitted].label, color: '#8c8c8c' },
  [ApplicationStatus.Viewed]: { label: applicationStatusMeta[ApplicationStatus.Viewed].label, color: '#1677ff' },
  [ApplicationStatus.SuitablePendingInvite]: { label: applicationStatusMeta[ApplicationStatus.SuitablePendingInvite].label, color: '#389e0d' },
  [ApplicationStatus.NotSuitable]: { label: applicationStatusMeta[ApplicationStatus.NotSuitable].label, color: '#cf1322' },
  [ApplicationStatus.Cancelled]: { label: applicationStatusMeta[ApplicationStatus.Cancelled].label, color: '#8c8c8c' },
  [ApplicationStatus.InterviewInvited]: { label: applicationStatusMeta[ApplicationStatus.InterviewInvited].label, color: '#8c8c8c' },
};

const visibleDeliveryStatuses = [
  ApplicationStatus.Submitted,
  ApplicationStatus.Viewed,
  ApplicationStatus.SuitablePendingInvite,
  ApplicationStatus.NotSuitable,
  ApplicationStatus.Cancelled,
  ApplicationStatus.InterviewInvited,
] as const satisfies readonly VisibleDeliveryStatus[];

export const deliveryWorkYearsOptions = ['应届生', '1年以内', '1-3年', '3-5年', '5-10年', '10年以上'] as const;

export const deliveryHighestEducationOptions = ['初中及以下', '中专/中技', '高中', '大专', '本科', '硕士', '博士'] as const;

export function getVisibleDeliveryStatuses(): VisibleDeliveryStatus[] {
  return [...visibleDeliveryStatuses];
}

export function getDeliveryDisplayStatus(status: DeliveryStatus): VisibleDeliveryStatus {
  switch (status) {
    case ApplicationStatus.Processing:
    case ApplicationStatus.ContinueProcessing:
    case ApplicationStatus.CompanyTimeout:
    case ApplicationStatus.InviteTimeout:
    case ApplicationStatus.PlatformFollowing:
      return ApplicationStatus.Viewed;
    case ApplicationStatus.InterviewPendingUser:
    case ApplicationStatus.InterviewAccepted:
    case ApplicationStatus.InterviewRejected:
    case ApplicationStatus.InterviewCompleted:
      return ApplicationStatus.InterviewInvited;
    case ApplicationStatus.Submitted:
    case ApplicationStatus.Viewed:
    case ApplicationStatus.SuitablePendingInvite:
    case ApplicationStatus.NotSuitable:
    case ApplicationStatus.Cancelled:
    case ApplicationStatus.InterviewInvited:
      return status;
    default:
      return ApplicationStatus.Viewed;
  }
}

export function resolveDeliveryStatusMeta(status: DeliveryStatus): { label: string; color: string } {
  return deliveryStatusMeta[getDeliveryDisplayStatus(status)];
}

export function getDeliveryStatusNote(status: DeliveryStatus): string | undefined {
  switch (status) {
    case ApplicationStatus.Processing:
      return '历史记录提示：该记录来自旧流程，后续请直接给出合适、不合适或邀约面试结果。';
    case ApplicationStatus.ContinueProcessing:
      return '历史记录提示：该记录来自旧流程，后续请直接给出合适、不合适或邀约面试结果。';
    case ApplicationStatus.CompanyTimeout:
      return '历史提醒：该记录曾因反馈超时被标记，不属于企业端新的简历匹配状态。';
    case ApplicationStatus.InviteTimeout:
      return '历史提醒：该记录曾因邀约超时被标记，不属于企业端新的简历匹配状态。';
    case ApplicationStatus.PlatformFollowing:
      return '平台协助提醒：该信息只作为当前记录的辅助展示。';
    case ApplicationStatus.InterviewPendingUser:
    case ApplicationStatus.InterviewAccepted:
    case ApplicationStatus.InterviewRejected:
    case ApplicationStatus.InterviewCompleted:
      return '历史兼容：邀约后的确认/结果属于面试状态，企业端简历匹配状态统一展示为“已邀约面试”。';
    default:
      return undefined;
  }
}

export function getDeliveryActionAvailability(
  status: DeliveryStatus,
): Record<DeliveryActionType, DeliveryActionState> {
  const disabledByDefault = {
    mark_viewed: { enabled: false },
    mark_suitable: { enabled: false },
    mark_not_suitable: { enabled: false },
    cancel: { enabled: false },
    invite_interview: { enabled: false },
  } satisfies Record<DeliveryActionType, DeliveryActionState>;

  switch (status) {
    case ApplicationStatus.Submitted:
      return {
        mark_viewed: { enabled: true },
        mark_suitable: { enabled: true },
        mark_not_suitable: { enabled: true },
        cancel: { enabled: true },
        invite_interview: { enabled: false, reason: '需先标记为合适待邀约' },
      };
    case ApplicationStatus.Viewed:
      return {
        mark_viewed: { enabled: false, reason: '当前已是企业已查看状态' },
        mark_suitable: { enabled: true },
        mark_not_suitable: { enabled: true },
        cancel: { enabled: true },
        invite_interview: { enabled: true },
      };
    case ApplicationStatus.SuitablePendingInvite:
      return {
        mark_viewed: { enabled: false, reason: '当前已是合适状态' },
        mark_suitable: { enabled: false, reason: '当前已是合适状态' },
        mark_not_suitable: { enabled: true },
        cancel: { enabled: true },
        invite_interview: { enabled: true },
      };
    case ApplicationStatus.NotSuitable:
      return {
        mark_viewed: { enabled: false, reason: '当前已是不合适状态' },
        mark_suitable: { enabled: true },
        mark_not_suitable: { enabled: false, reason: '当前已是不合适状态' },
        cancel: { enabled: true },
        invite_interview: { enabled: false, reason: '请先恢复为可继续处理的简历匹配状态' },
      };
    case ApplicationStatus.InterviewInvited:
    case ApplicationStatus.InterviewPendingUser:
    case ApplicationStatus.InterviewAccepted:
    case ApplicationStatus.InterviewRejected:
    case ApplicationStatus.InterviewCompleted:
      return {
        mark_viewed: { enabled: false, reason: '已进入面试阶段，请在面试流程中继续处理' },
        mark_suitable: { enabled: false, reason: '已进入面试阶段，请在面试流程中继续处理' },
        mark_not_suitable: { enabled: false, reason: '已进入面试阶段，请在面试流程中继续处理' },
        cancel: { enabled: false, reason: '已进入面试阶段，请在面试流程中继续处理' },
        invite_interview: { enabled: false, reason: '已存在面试邀约或面试记录' },
      };
    case ApplicationStatus.ContinueProcessing:
    case ApplicationStatus.Processing:
      return {
        mark_viewed: { enabled: false, reason: '历史兼容状态，等待系统返回可执行操作' },
        mark_suitable: { enabled: false, reason: '历史兼容状态，等待系统返回可执行操作' },
        mark_not_suitable: { enabled: false, reason: '历史兼容状态，等待系统返回可执行操作' },
        cancel: { enabled: false, reason: '历史兼容状态，等待系统返回可执行操作' },
        invite_interview: { enabled: false, reason: '历史兼容状态，等待系统返回可执行操作' },
      };
    case ApplicationStatus.Cancelled:
      return {
        mark_viewed: { enabled: false, reason: '当前投递已取消' },
        mark_suitable: { enabled: false, reason: '当前投递已取消' },
        mark_not_suitable: { enabled: false, reason: '当前投递已取消' },
        cancel: { enabled: false, reason: '当前投递已取消' },
        invite_interview: { enabled: false, reason: '当前投递已取消' },
      };
    case ApplicationStatus.CompanyTimeout:
    case ApplicationStatus.InviteTimeout:
    case ApplicationStatus.PlatformFollowing:
      return {
        mark_viewed: { enabled: false, reason: '当前为历史兼容催办状态，等待系统返回可执行操作' },
        mark_suitable: { enabled: false, reason: '当前为历史兼容催办状态，等待系统返回可执行操作' },
        mark_not_suitable: { enabled: false, reason: '当前为历史兼容催办状态，等待系统返回可执行操作' },
        cancel: { enabled: false, reason: '当前为历史兼容催办状态，等待系统返回可执行操作' },
        invite_interview: { enabled: false, reason: '当前为历史兼容催办状态，等待系统返回可执行操作' },
      };
    default:
      return disabledByDefault;
  }
}

export function getInterviewStatusLabelForDisplay(status: ApplicationStatus | InterviewStatus): string {
  switch (status) {
    case ApplicationStatus.InterviewPendingUser:
      return '待确认';
    case ApplicationStatus.InterviewAccepted:
      return '待面试';
    case ApplicationStatus.InterviewRejected:
      return '异常';
    case ApplicationStatus.InterviewCompleted:
      return '待面试';
    case InterviewStatus.PendingConfirmation:
      return '待确认';
    case InterviewStatus.Accepted:
    case InterviewStatus.PendingInterview:
    case InterviewStatus.Completed:
      return '待面试';
    case InterviewStatus.Passed:
      return '通过';
    case InterviewStatus.NotPassed:
      return '未通过';
    case InterviewStatus.Rejected:
    case InterviewStatus.Cancelled:
    case InterviewStatus.Expired:
      return '异常';
    default:
      return '状态待确认';
  }
}

export function getDeliveryInterviewStateForDisplay(
  status: DeliveryStatus,
  interviewStatus?: InterviewStatus,
): DeliveryRecordInterviewState | undefined {
  if (interviewStatus) {
    return {
      label: getInterviewStatusLabelForDisplay(interviewStatus),
      source: 'interview',
    };
  }

  switch (status) {
    case ApplicationStatus.InterviewPendingUser:
    case ApplicationStatus.InterviewAccepted:
    case ApplicationStatus.InterviewRejected:
    case ApplicationStatus.InterviewCompleted:
      return {
        label: getInterviewStatusLabelForDisplay(status),
        source: 'application',
      };
    default:
      return undefined;
  }
}
