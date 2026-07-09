import {
  ApplicationStatus,
  type EnterpriseApplicationActionResultDto,
  type EnterpriseApplicationAvailableActionDto,
  InterviewStatus,
} from '@nuanyi/shared-kernel';

import type {
  DeliveryActionState,
  DeliveryActionType,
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

export type DeliveryApiStatusSource = 'enterprise' | 'platform' | 'system';

export type DeliveryApiEducationExperience = {
  school?: string;
  degree?: string;
  major?: string;
};

export type DeliveryApiWorkExperience = {
  company?: string;
  title?: string;
  description?: string;
};

export interface DeliveryApiListItemDto {
  applicationId?: string;
  job?: {
    jobId?: string;
    jobGroupId?: string;
    title?: string;
  };
  resumeSummary?: {
    userId?: string;
    name?: string;
    mobileMasked?: string;
    highestEducation?: string;
    workYears?: string;
    jobExpectationTitle?: string;
    cities?: string[];
  };
  status?: ApplicationStatus;
  interviewStatus?: InterviewStatus;
  statusSource?: DeliveryApiStatusSource;
  availableActions?: EnterpriseApplicationAvailableActionDto[];
  submittedAt?: string;
  updatedAt?: string;
}

export interface DeliveryApiDetailDto extends DeliveryApiListItemDto {
  company?: {
    companyId?: string;
    companyName?: string;
  };
  resumeSnapshot?: {
    resumeId?: string;
    userId?: string;
    name?: string;
    mobileMasked?: string;
    basicInfo?: {
      name?: string;
      mobile?: string;
      mobileMasked?: string;
      gender?: string;
      birthMonth?: string;
      highestEducation?: string;
      workYears?: string;
    };
    disabilityInfo?: {
      disabilityType?: string;
      disabilityLevel?: string;
      disabilityAuthStatus?: string;
    };
    jobExpectations?: Array<{
      expectationId?: string;
      title?: string;
      cities?: string[];
      salaryExpectation?: string;
    }>;
    experienceSummary?: {
      educationExperiences?: DeliveryApiEducationExperience[];
      workExperiences?: DeliveryApiWorkExperience[];
      skills?: string[];
    };
    accessibilityTags?: string[];
    attachments?: Array<{
      attachmentId?: string;
      fileName?: string;
      downloadUrl?: string;
    }>;
    completenessScore?: number;
    missingRequiredFields?: string[];
    updatedAt?: string;
  };
  statusHistory?: Array<{
    historyId?: string;
    fromStatus?: ApplicationStatus;
    toStatus?: ApplicationStatus;
    sourceType?: DeliveryApiStatusSource;
    operatorId?: string;
    remark?: string;
    createdAt?: string;
  }>;
  viewedAt?: string;
}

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
    candidateName: resumeSummary.name ?? '未命名求职者',
    mobile: resumeSummary.mobileMasked ?? '等待 API 完整手机号',
    maskedMobile: resumeSummary.mobileMasked ?? '联系方式未授权',
    city: expectedCities.join(' ') || '待填写',
    resumeEducation: normalizeDeliveryHighestEducation(resumeSummary.highestEducation),
    resumeExperience: normalizeDeliveryWorkYears(resumeSummary.workYears),
    disabilityInfo: '详情中查看',
    certificationStatus: '详情中查看',
    expectedPosition: resumeSummary.jobExpectationTitle ?? '未填写',
    expectedCity: expectedCities.join('、') || '未填写',
    expectedSalary: '未填写',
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
    educationSummary: normalizeDeliveryHighestEducation(resumeSummary.highestEducation),
    workSummary: normalizeDeliveryWorkYears(resumeSummary.workYears),
    contactVisibilityNote: '联系方式按授权脱敏展示。',
    latestNote: '真实状态历史同步后展示。',
    statusNote: getDeliveryStatusNote(rawStatus),
    statusHistorySummary: [],
  };
}

export function fromEnterpriseApplicationDetailDto(dto: DeliveryApiDetailDto): DeliveryRecord {
  const record = fromEnterpriseApplicationListItemDto(dto);
  const snapshot = dto.resumeSnapshot;
  const basicInfo = snapshot?.basicInfo;
  const disabilityInfo = snapshot?.disabilityInfo;
  const expectation = snapshot?.jobExpectations?.[0];
  const experienceSummary = snapshot?.experienceSummary;
  const educationSummary = formatEducationSummary(experienceSummary?.educationExperiences);
  const workSummary = formatWorkSummary(experienceSummary?.workExperiences);
  const latestHistory = dto.statusHistory?.[dto.statusHistory.length - 1];

  return {
    ...record,
    candidateName: snapshot?.name ?? basicInfo?.name ?? record.candidateName,
    mobile: basicInfo?.mobile ?? snapshot?.mobileMasked ?? basicInfo?.mobileMasked ?? record.mobile,
    maskedMobile: snapshot?.mobileMasked ?? basicInfo?.mobileMasked ?? record.maskedMobile,
    city: expectation?.cities?.join(' ') || record.city,
    resumeEducation: normalizeDeliveryHighestEducation(basicInfo?.highestEducation) ?? record.resumeEducation,
    resumeExperience: normalizeDeliveryWorkYears(basicInfo?.workYears) ?? record.resumeExperience,
    disabilityInfo: [disabilityInfo?.disabilityType, disabilityInfo?.disabilityLevel].filter(Boolean).join(' / ') || '未填写',
    certificationStatus: disabilityInfo?.disabilityAuthStatus ?? '未填写',
    expectedPosition: expectation?.title ?? record.expectedPosition,
    expectedCity: expectation?.cities?.join('、') || record.expectedCity,
    expectedSalary: expectation?.salaryExpectation ?? record.expectedSalary,
    accessibilityTags: snapshot?.accessibilityTags ?? [],
    skills: experienceSummary?.skills ?? [],
    educationSummary,
    workSummary,
    attachmentResumeName: snapshot?.attachments?.[0]?.fileName ?? record.attachmentResumeName,
    attachmentResumeUrl: snapshot?.attachments?.[0]?.downloadUrl,
    contactVisibilityNote: '联系方式按授权脱敏展示；敏感证件信息不进入企业端展示模型。',
    latestNote: latestHistory?.remark ?? '暂无最新备注。',
    latestInterviewRemark: dto.interviewStatus ? latestHistory?.remark : undefined,
    statusNote: getDeliveryStatusNote(dto.status ?? ApplicationStatus.Submitted),
    statusHistorySummary: (dto.statusHistory ?? []).map((item) => ({
      historyId: item.historyId ?? `${item.createdAt ?? 'history'}-${item.toStatus ?? 'status'}`,
      fromStatus: item.fromStatus ? getReadableDeliveryStatus(item.fromStatus) : '初始状态',
      toStatus: item.toStatus ? getReadableDeliveryStatus(item.toStatus) : '未记录',
      source: formatStatusSource(item.sourceType),
      operator: item.operatorId ?? '系统记录',
      remark: item.remark ?? '暂无备注',
      createdAt: formatDeliveryTime(item.createdAt),
    })),
  };
}

export function fromEnterpriseApplicationActionResultDto(dto: EnterpriseApplicationActionResultDto): DeliveryRecord {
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
  availableActions: EnterpriseApplicationAvailableActionDto[] | undefined,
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
    case 'mark_suitable':
    case 'mark_not_suitable':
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
    mark_suitable: { enabled: false, reason: fallback.mark_suitable.reason ?? '当前状态暂不可执行该操作' },
    mark_not_suitable: { enabled: false, reason: fallback.mark_not_suitable.reason ?? '当前状态暂不可执行该操作' },
    invite_interview: { enabled: false, reason: fallback.invite_interview.reason ?? '当前状态暂不可执行该操作' },
  };
}

function formatStatusSource(source: DeliveryApiStatusSource | undefined): string {
  return source ? statusSourceLabelMap[source] : '系统';
}

function getReadableDeliveryStatus(status: ApplicationStatus): string {
  return getDeliveryDisplayStatus(status) === ApplicationStatus.InterviewInvited
    ? '已邀约面试'
    : getDeliveryDisplayStatus(status) === ApplicationStatus.SuitablePendingInvite
      ? '合适待邀约'
      : getDeliveryDisplayStatus(status) === ApplicationStatus.NotSuitable
        ? '暂不合适'
        : getDeliveryDisplayStatus(status) === ApplicationStatus.Cancelled
          ? '已取消'
          : getDeliveryDisplayStatus(status) === ApplicationStatus.Submitted
            ? '已投递'
            : '已查看';
}

function formatEducationSummary(experiences: DeliveryApiEducationExperience[] | undefined): string {
  if (!experiences?.length) {
    return '未填写';
  }

  return experiences
    .map((item) => [item.school, item.major, item.degree].filter(Boolean).join(' · '))
    .join('；');
}

function formatWorkSummary(experiences: DeliveryApiWorkExperience[] | undefined): string {
  if (!experiences?.length) {
    return '未填写';
  }

  return experiences
    .map((item) => [item.company, item.title, item.description].filter(Boolean).join(' · '))
    .join('；');
}

function formatDeliveryTime(value: string | undefined): string {
  return value?.replace('T', ' ').replace(/\.\d{3}Z$/, '') ?? '未记录';
}
