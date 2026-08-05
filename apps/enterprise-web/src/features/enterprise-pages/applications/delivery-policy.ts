import {
  ApplicationStatus,
  applicationStatusMeta,
  InterviewStatus,
  interviewStatusLabelMap,
} from '@nuanyi/shared-kernel';

import type {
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
  [ApplicationStatus.NotSuitable]: { label: applicationStatusMeta[ApplicationStatus.NotSuitable].label, color: '#cf1322' },
  [ApplicationStatus.Cancelled]: { label: applicationStatusMeta[ApplicationStatus.Cancelled].label, color: '#8c8c8c' },
  [ApplicationStatus.InterviewInvited]: { label: applicationStatusMeta[ApplicationStatus.InterviewInvited].label, color: '#8c8c8c' },
};

const visibleDeliveryStatuses = [
  ApplicationStatus.Submitted,
  ApplicationStatus.Viewed,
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
    case ApplicationStatus.CompanyTimeout:
    case ApplicationStatus.InviteTimeout:
    case ApplicationStatus.PlatformFollowing:
      return ApplicationStatus.Viewed;
    case ApplicationStatus.Submitted:
    case ApplicationStatus.Viewed:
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
    case ApplicationStatus.CompanyTimeout:
      return '历史提醒：该记录曾因反馈超时被标记，不属于企业端新的简历匹配状态。';
    case ApplicationStatus.InviteTimeout:
      return '历史提醒：该记录曾因邀约超时被标记，不属于企业端新的简历匹配状态。';
    case ApplicationStatus.PlatformFollowing:
      return '平台协助提醒：该信息只作为当前记录的辅助展示。';
    default:
      return undefined;
  }
}

export function getInterviewStatusLabelForDisplay(status: InterviewStatus): string {
  return interviewStatusLabelMap[status];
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

  return undefined;
}
