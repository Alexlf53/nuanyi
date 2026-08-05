import {
  ApplicationStatus,
  getEnterpriseApplicationActionDisabledReason,
  type EnterpriseApplicationActionResultDto,
  type EnterpriseApplicationAvailableActionDto,
  type EnterpriseApplicationDetailDto,
  type EnterpriseApplicationListItemDto,
  InterviewStatus,
} from '@nuanyi/shared-kernel';

import type {
  DeliveryActionState,
  DeliveryActionType,
  DeliveryDetailRecord,
  DeliveryRecord,
  DeliveryStatus,
} from './delivery-contract';
import {
  deliveryHighestEducationOptions,
  deliveryWorkYearsOptions,
  getDeliveryDisplayStatus,
  getDeliveryInterviewStateForDisplay,
} from './delivery-policy';

export type DeliveryApiStatusSource = EnterpriseApplicationListItemDto['statusSource'];
export type DeliveryApiListItemDto = EnterpriseApplicationListItemDto & {
  interviewStatus?: InterviewStatus;
};
export type DeliveryApiDetailDto = EnterpriseApplicationDetailDto & {
  interviewStatus?: InterviewStatus;
};
type DeliveryApiAvailableAction = EnterpriseApplicationAvailableActionDto;

const deliveryHighestEducationLegacyAliasMap = {
  中专: '中专/中技',
  中技: '中专/中技',
  '高中/中专': '中专/中技',
  研究生: '硕士',
  '硕士及以上': '硕士',
  '博士及以上': '博士',
} as const satisfies Record<string, (typeof deliveryHighestEducationOptions)[number]>;

const statusSourceLabelMap: Record<DeliveryApiStatusSource, string> = {
  enterprise: '企业',
  platform: '平台客服',
  system: '系统',
};

export function mapEnterpriseApplicationDtoForTypecheck(dto: DeliveryApiDetailDto): DeliveryRecord {
  return fromEnterpriseApplicationDetailDto(dto);
}

export function normalizeDeliveryHighestEducation(value: string | undefined): string {
  if (!value) {
    return '未填写';
  }

  return deliveryHighestEducationLegacyAliasMap[value as keyof typeof deliveryHighestEducationLegacyAliasMap] ?? value;
}

export function normalizeDeliveryWorkYears(value: string | undefined): string {
  if (!value) {
    return '未填写';
  }

  if (deliveryWorkYearsOptions.some((option) => option === value)) {
    return value;
  }

  if (value === '应届' || value === '应届毕业生' || value === '0年') {
    return '应届生';
  }

  const matchedYears = value.match(/^(\d+)(?:\+)?年$/);
  if (!matchedYears) {
    return value;
  }

  const years = Number(matchedYears[1]);
  if (years < 1) {
    return '应届生';
  }
  if (years < 2) {
    return '1年以内';
  }
  if (years <= 3) {
    return '1-3年';
  }
  if (years <= 5) {
    return '3-5年';
  }
  if (years <= 10) {
    return '5-10年';
  }

  return '10年以上';
}

export function fromEnterpriseApplicationListItemDto(dto: DeliveryApiListItemDto): DeliveryRecord {
  const applicationId = dto.applicationId;
  if (!applicationId) {
    throw new Error('投递记录缺少必要信息');
  }

  const resumeSummary = dto.resumeSummary ?? {};
  const expectedCities = resumeSummary.cities ?? [];
  const rawStatus = dto.status ?? ApplicationStatus.Submitted;
  const status = getDeliveryDisplayStatus(rawStatus);
  const interviewState = getDeliveryInterviewStateForDisplay(rawStatus, dto.interviewStatus);
  return {
    deliveryId: applicationId,
    jobId: dto.job.jobId,
    candidateId: resumeSummary.userId,
    candidateName: resumeSummary.name ?? '',
    maskedMobile: resumeSummary.mobileMasked ?? '',
    city: expectedCities.join(' '),
    resumeEducation: normalizeDeliveryHighestEducation(resumeSummary.highestEducation),
    resumeExperience: normalizeDeliveryWorkYears(resumeSummary.workYears),
    expectedPosition: resumeSummary.jobExpectationTitle ?? '',
    expectedCity: expectedCities.join('、'),
    jobTitle: dto.job.title,
    status,
    interviewStatus: dto.interviewStatus,
    interviewState,
    availableActions: resolveDeliveryAvailableActions(dto.availableActions, rawStatus),
    statusSource: formatStatusSource(dto.statusSource),
    submittedAt: formatDeliveryTime(dto.submittedAt),
    updatedAt: formatDeliveryTime(dto.updatedAt),
    statusHistorySummary: [],
    interviewResultSummary: dto.interviewResultSummary
      ? {
        status: dto.interviewResultSummary.status,
        concludedAt: formatDeliveryTime(dto.interviewResultSummary.concludedAt),
        remark: dto.interviewResultSummary.remark,
      }
      : undefined,
  };
}

export function fromEnterpriseApplicationDetailDto(dto: DeliveryApiDetailDto): DeliveryDetailRecord {
  const record = fromEnterpriseApplicationListItemDto(dto);
  return {
    ...record,
    statusHistorySummary: (dto.statusHistory ?? []).map((item) => ({
      historyId: item.historyId ?? `${item.createdAt ?? 'history'}-${item.toStatus ?? 'status'}`,
      fromStatus: item.fromStatus ? getReadableDeliveryStatus(item.fromStatus) : '初始状态',
      toStatus: item.toStatus ? getReadableDeliveryStatus(item.toStatus) : '未记录',
      sourceType: item.sourceType,
      source: formatStatusSource(item.sourceType),
      operator: item.operatorName,
      remark: item.remark ?? '暂无备注',
      createdAt: formatDeliveryTime(item.createdAt),
    })),
  };
}

export function fromEnterpriseApplicationActionResultDto(dto: EnterpriseApplicationActionResultDto): DeliveryDetailRecord {
  const detail = fromEnterpriseApplicationDetailDto(dto);
  if (!dto.interview) {
    return detail;
  }

  return {
    ...detail,
    interviewStatus: dto.interview.status,
    interviewState: getDeliveryInterviewStateForDisplay(detail.status, dto.interview.status),
  };
}

export function resolveDeliveryAvailableActions(
  availableActions: DeliveryApiAvailableAction[],
  status: ApplicationStatus,
): Record<DeliveryActionType, DeliveryActionState> {
  const actionByType = new Map(availableActions.map((action) => [action.action, action]));
  return {
    mark_viewed: toDeliveryActionState(actionByType.get('mark_viewed'), status, 'mark_viewed'),
    mark_not_suitable: toDeliveryActionState(actionByType.get('mark_not_suitable'), status, 'mark_not_suitable'),
    cancel: toDeliveryActionState(actionByType.get('cancel'), status, 'cancel'),
    invite_interview: toDeliveryActionState(actionByType.get('invite_interview'), status, 'invite_interview'),
  };
}

function toDeliveryActionState(
  action: DeliveryApiAvailableAction | undefined,
  status: ApplicationStatus,
  actionType: DeliveryActionType,
): DeliveryActionState {
  if (!action) {
    return {
      enabled: false,
      reason: getEnterpriseApplicationActionDisabledReason(status, actionType),
    };
  }

  return action.enabled ? { enabled: true } : { enabled: false, reason: action.disabledReason };
}

function formatStatusSource(source: DeliveryApiStatusSource | undefined): string {
  return source ? statusSourceLabelMap[source] : '系统';
}

function getReadableDeliveryStatus(status: ApplicationStatus): string {
  return getDeliveryDisplayStatus(status) === ApplicationStatus.InterviewInvited
    ? '已邀约面试'
    : getDeliveryDisplayStatus(status) === ApplicationStatus.NotSuitable
        ? '暂不合适'
        : getDeliveryDisplayStatus(status) === ApplicationStatus.Cancelled
          ? '已取消'
          : getDeliveryDisplayStatus(status) === ApplicationStatus.Submitted
            ? '已投递'
            : '已查看';
}

function formatDeliveryTime(value: string | undefined): string {
  return value?.replace('T', ' ').replace(/\.\d{3}Z$/, '') ?? '未记录';
}
