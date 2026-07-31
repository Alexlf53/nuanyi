import {
  ApplicationStatus,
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
  getDeliveryActionAvailability,
  getDeliveryDisplayStatus,
  getDeliveryInterviewStateForDisplay,
  getDeliveryStatusNote,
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
    candidateName: resumeSummary.name ?? '未命名求职者',
    mobile: resumeSummary.mobileMasked ?? '暂无联系方式',
    maskedMobile: resumeSummary.mobileMasked ?? '联系方式未授权',
    gender: '详情中查看',
    wechat: '详情中查看',
    birthMonth: '详情中查看',
    city: expectedCities.join(' ') || '待填写',
    resumeEducation: normalizeDeliveryHighestEducation(resumeSummary.highestEducation),
    resumeExperience: normalizeDeliveryWorkYears(resumeSummary.workYears),
    disabilityInfo: '详情中查看',
    disabilityType: '详情中查看',
    disabilityLevel: '详情中查看',
    certificationStatus: '详情中查看',
    expectedPosition: resumeSummary.jobExpectationTitle ?? '未填写',
    expectedCity: expectedCities.join('、') || '未填写',
    expectedSalary: '未填写',
    expectedIndustries: [],
    jobTitle: dto.job?.title ?? '未命名职位',
    jobCity: '详情中查看',
    jobSalary: '详情中查看',
    status,
    interviewStatus: dto.interviewStatus,
    interviewState,
    availableActions: resolveDeliveryAvailableActions(rawStatus, dto.availableActions),
    statusSource: formatStatusSource(dto.statusSource),
    owner: '企业',
    submittedAt: formatDeliveryTime(dto.submittedAt),
    updatedAt: formatDeliveryTime(dto.updatedAt),
    accessibilityTags: [],
    skills: [],
    contactVisibilityNote: '联系方式按授权脱敏展示。',
    latestNote: '真实状态历史同步后展示。',
    statusNote: getDeliveryStatusNote(rawStatus),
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
  const latestHistory = dto.statusHistory?.[dto.statusHistory.length - 1];

  return {
    ...record,
    latestNote: latestHistory?.remark ?? '暂无最新备注。',
    latestInterviewRemark: dto.interviewStatus ? latestHistory?.remark : undefined,
    statusNote: getDeliveryStatusNote(dto.status ?? ApplicationStatus.Submitted),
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

function resolveDeliveryAvailableActions(
  status: DeliveryStatus,
  availableActions: DeliveryApiAvailableAction[] | undefined,
): Record<DeliveryActionType, DeliveryActionState> {
  if (!availableActions?.length) {
    return getDeliveryActionAvailability(status);
  }

  const fallback = getDeliveryActionAvailability(status);
  const normalized = createDisabledDeliveryActions(fallback);

  for (const action of availableActions) {
    const actionType = normalizeDeliveryActionType(action.action);
    if (!actionType) {
      continue;
    }

    normalized[actionType] = action.enabled
      ? { enabled: true }
      : { enabled: false, reason: action.disabledReason ?? fallback[actionType].reason };
  }

  return normalized;
}

function normalizeDeliveryActionType(value: string | undefined): DeliveryActionType | undefined {
  switch (value) {
    case 'mark_not_suitable':
    case 'mark_viewed':
    case 'cancel':
    case 'invite_interview':
      return value;
    default:
      return undefined;
  }
}

function createDisabledDeliveryActions(
  fallback: Record<DeliveryActionType, DeliveryActionState>,
): Record<DeliveryActionType, DeliveryActionState> {
  return {
    mark_viewed: { enabled: false, reason: fallback.mark_viewed.reason ?? '当前状态暂不可执行该操作' },
    mark_not_suitable: { enabled: false, reason: fallback.mark_not_suitable.reason ?? '当前状态暂不可执行该操作' },
    cancel: { enabled: false, reason: fallback.cancel.reason ?? '当前状态暂不可执行该操作' },
    invite_interview: { enabled: false, reason: fallback.invite_interview.reason ?? '当前状态暂不可执行该操作' },
  };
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
