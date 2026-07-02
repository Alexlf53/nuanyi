import {
  ApplicationStatus,
  applicationStatusMeta,
  InterviewStatus,
  interviewStatusLabelMap,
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
  [ApplicationStatus.Submitted]: { label: applicationStatusMeta[ApplicationStatus.Submitted].label, color: '#d48806' },
  [ApplicationStatus.Viewed]: { label: applicationStatusMeta[ApplicationStatus.Viewed].label, color: '#1677ff' },
  [ApplicationStatus.SuitablePendingInvite]: { label: applicationStatusMeta[ApplicationStatus.SuitablePendingInvite].label, color: '#389e0d' },
  [ApplicationStatus.NotSuitable]: { label: applicationStatusMeta[ApplicationStatus.NotSuitable].label, color: '#8c8c8c' },
  [ApplicationStatus.Cancelled]: { label: applicationStatusMeta[ApplicationStatus.Cancelled].label, color: '#8c8c8c' },
  [ApplicationStatus.InterviewInvited]: { label: applicationStatusMeta[ApplicationStatus.InterviewInvited].label, color: '#531dab' },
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
      return '历史兼容：企业处理中已不再作为新的简历匹配状态写入。';
    case ApplicationStatus.ContinueProcessing:
      return '历史兼容：继续处理中已下线，后续应直接给出合适、不合适或邀约面试结果。';
    case ApplicationStatus.CompanyTimeout:
      return '平台线索/SLA 提示：企业超时未反馈，不属于企业端新的简历匹配状态。';
    case ApplicationStatus.InviteTimeout:
      return '平台线索/SLA 提示：合适后超时未邀约，不属于企业端新的简历匹配状态。';
    case ApplicationStatus.PlatformFollowing:
      return '平台跟进信息：平台客服正在跟进，该信息只作为 read model 辅助展示。';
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
    mark_suitable: { enabled: false },
    mark_not_suitable: { enabled: false },
    invite_interview: { enabled: false },
  } satisfies Record<DeliveryActionType, DeliveryActionState>;

  switch (status) {
    case ApplicationStatus.Submitted:
    case ApplicationStatus.Viewed:
      return {
        mark_suitable: { enabled: true },
        mark_not_suitable: { enabled: true },
        invite_interview: { enabled: true },
      };
    case ApplicationStatus.SuitablePendingInvite:
      return {
        mark_suitable: { enabled: false, reason: '当前已是合适状态' },
        mark_not_suitable: { enabled: true },
        invite_interview: { enabled: true },
      };
    case ApplicationStatus.NotSuitable:
      return {
        mark_suitable: { enabled: true },
        mark_not_suitable: { enabled: false, reason: '当前已是不合适状态' },
        invite_interview: { enabled: false, reason: '请先恢复为可继续处理的简历匹配状态' },
      };
    case ApplicationStatus.InterviewInvited:
    case ApplicationStatus.InterviewPendingUser:
    case ApplicationStatus.InterviewAccepted:
    case ApplicationStatus.InterviewRejected:
    case ApplicationStatus.InterviewCompleted:
      return {
        mark_suitable: { enabled: false, reason: '已进入面试阶段，请在面试流程中继续处理' },
        mark_not_suitable: { enabled: false, reason: '已进入面试阶段，请在面试流程中继续处理' },
        invite_interview: { enabled: false, reason: '已存在面试邀约或面试记录' },
      };
    case ApplicationStatus.ContinueProcessing:
    case ApplicationStatus.Processing:
      return {
        mark_suitable: { enabled: false, reason: '历史兼容状态，等待 API 返回可执行动作' },
        mark_not_suitable: { enabled: false, reason: '历史兼容状态，等待 API 返回可执行动作' },
        invite_interview: { enabled: false, reason: '历史兼容状态，等待 API 返回可执行动作' },
      };
    case ApplicationStatus.Cancelled:
      return {
        mark_suitable: { enabled: false, reason: '当前投递已取消' },
        mark_not_suitable: { enabled: false, reason: '当前投递已取消' },
        invite_interview: { enabled: false, reason: '当前投递已取消' },
      };
    case ApplicationStatus.CompanyTimeout:
    case ApplicationStatus.InviteTimeout:
    case ApplicationStatus.PlatformFollowing:
      return {
        mark_suitable: { enabled: false, reason: '当前为历史兼容 SLA/催办状态，等待 API 返回可执行动作' },
        mark_not_suitable: { enabled: false, reason: '当前为历史兼容 SLA/催办状态，等待 API 返回可执行动作' },
        invite_interview: { enabled: false, reason: '当前为历史兼容 SLA/催办状态，等待 API 返回可执行动作' },
      };
    default:
      return disabledByDefault;
  }
}

export function getInterviewStatusLabelForDisplay(status: ApplicationStatus | InterviewStatus): string {
  switch (status) {
    case ApplicationStatus.InterviewPendingUser:
      return interviewStatusLabelMap[InterviewStatus.PendingConfirmation];
    case ApplicationStatus.InterviewAccepted:
      return interviewStatusLabelMap[InterviewStatus.Accepted];
    case ApplicationStatus.InterviewRejected:
      return interviewStatusLabelMap[InterviewStatus.Rejected];
    case ApplicationStatus.InterviewCompleted:
      return interviewStatusLabelMap[InterviewStatus.Completed];
    default:
      return interviewStatusLabelMap[status as InterviewStatus];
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
