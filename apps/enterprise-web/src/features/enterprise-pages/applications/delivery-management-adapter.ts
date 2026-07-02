import {
  ApplicationStatus,
  type EnterpriseApplicationActionResultDto,
  type EnterpriseApplicationAvailableActionDto,
  type EnterpriseSession,
  type InviteEnterpriseApplicationInterviewRequestDto,
  InterviewStatus,
} from '@nuanyi/shared-kernel';

import type {
  DeliveryActionFeedback,
  DeliveryActionState,
  DeliveryActionType,
  DeliveryListQuery,
  DeliveryListResult,
  DeliveryRecord,
  DeliveryStatus,
  EnterpriseDeliverySessionContext,
} from './delivery-contract';
import {
  getMockDeliveryRecord,
  listMockDeliveries,
  waitForMockLatency,
} from './delivery-mock';
import {
  deliveryHighestEducationOptions,
  deliveryWorkYearsOptions,
  getDeliveryActionAvailability,
  getDeliveryDisplayStatus,
  getDeliveryInterviewStateForDisplay,
  getDeliveryStatusNote,
} from './delivery-policy';

export type {
  DeliveryActionFeedback,
  DeliveryActionState,
  DeliveryActionType,
  DeliveryListQuery,
  DeliveryListResult,
  DeliveryRecord,
  DeliveryRecordInterviewState,
  DeliveryStatus,
  EnterpriseDeliverySessionContext,
  VisibleDeliveryStatus,
} from './delivery-contract';
export {
  deliveryResumeFieldLabels,
  deliveryStatusMeta,
  deliveryWorkYearsOptions,
  deliveryHighestEducationOptions,
  getVisibleDeliveryStatuses,
  getDeliveryDisplayStatus,
  resolveDeliveryStatusMeta,
  getDeliveryStatusNote,
  getDeliveryActionAvailability,
  getInterviewStatusLabelForDisplay,
  getDeliveryInterviewStateForDisplay,
} from './delivery-policy';

type DeliveryApiSource = 'mock' | 'api';
type DeliveryApiStatusSource = 'enterprise' | 'platform' | 'system';
type DeliveryApiEducationExperience = {
  school?: string;
  degree?: string;
  major?: string;
};
type DeliveryApiWorkExperience = {
  company?: string;
  title?: string;
  description?: string;
};

interface DeliveryApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

interface DeliveryApiListData {
  items?: DeliveryApiListItemDto[];
  pagination?: {
    totalItems?: number;
  };
  total?: number;
}

interface DeliveryApiListItemDto {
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

interface DeliveryApiDetailDto extends DeliveryApiListItemDto {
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

const deliveryApiSource: DeliveryApiSource =
  process.env.NEXT_PUBLIC_ENTERPRISE_APPLICATION_API_SOURCE === 'api' ? 'api' : 'mock';

const deliveryApiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

const enterpriseSessionHeaders = {
  companyId: 'x-enterprise-session-company-id',
  accountId: 'x-enterprise-session-account-id',
} as const;

const deliveryActionEndpointMap: Record<DeliveryActionType, string> = {
  mark_suitable: 'mark-suitable',
  mark_not_suitable: 'mark-not-suitable',
  invite_interview: 'invite-interview',
};

const deliveryActionPrepareOnlyMessageMap: Record<DeliveryActionType, string> = {
  mark_suitable: '标记合适待 API 接入',
  mark_not_suitable: '标记不合适待 API 接入',
  invite_interview: '邀约面试待 API 接入',
};

const deliveryActionRuntimeUnavailableMessageMap: Record<DeliveryActionType, string> = {
  mark_suitable: '标记合适暂未接入，请稍后再试',
  mark_not_suitable: '标记暂不合适暂未接入，请稍后再试',
  invite_interview: '邀约面试暂未接入，请稍后再试',
};

const deliveryActionSuccessMessageMap: Record<DeliveryActionType, string> = {
  mark_suitable: '已标记为合适',
  mark_not_suitable: '已标记为暂不合适',
  invite_interview: '已发起面试邀约',
};

const deliveryActionEnabledEnvKey = 'NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED';
const deliveryActionApiEnabled =
  process.env.NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED === 'true';

const statusSourceLabelMap: Record<DeliveryApiStatusSource, string> = {
  enterprise: '企业',
  platform: '平台客服',
  system: '系统',
};

export function createEnterpriseDeliverySessionContext(session: EnterpriseSession): EnterpriseDeliverySessionContext {
  return {
    companyId: session.company.id,
    accountId: session.account.id,
  };
}

export async function listEnterpriseDeliveries(
  query: DeliveryListQuery = {},
  sessionContext?: EnterpriseDeliverySessionContext,
): Promise<DeliveryListResult> {
  if (deliveryApiSource === 'api') {
    ensureEnterpriseDeliverySessionContext(sessionContext);
    return listEnterpriseDeliveriesFromApi(query, sessionContext);
  }

  return listMockDeliveries(query);
}

export async function getEnterpriseDelivery(
  deliveryId: string,
  sessionContext?: EnterpriseDeliverySessionContext,
): Promise<DeliveryRecord> {
  if (deliveryApiSource === 'api') {
    ensureEnterpriseDeliverySessionContext(sessionContext);
    const detail = await requestEnterpriseDeliveryApi<DeliveryApiDetailDto>(`/enterprise/applications/${deliveryId}`, {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    });
    return fromEnterpriseApplicationDetailDto(detail);
  }

  return getMockDeliveryRecord(deliveryId);
}

export function mapEnterpriseApplicationDtoForTypecheck(dto: DeliveryApiDetailDto): DeliveryRecord {
  return fromEnterpriseApplicationDetailDto(dto);
}

export function getDeliveryActionRequestPath(deliveryId: string, actionType: DeliveryActionType): string {
  return `/enterprise/applications/${deliveryId}/actions/${deliveryActionEndpointMap[actionType]}`;
}

export function buildDeliveryActionRequest(
  deliveryId: string,
  actionType: DeliveryActionType,
): {
  path: string;
  method: 'POST';
  body: MarkEnterpriseDeliveryActionRequest;
} {
  return {
    path: getDeliveryActionRequestPath(deliveryId, actionType),
    method: 'POST',
    body: buildDeliveryActionRequestBody(actionType),
  };
}

export function getDeliveryActionExecutionReadiness(): {
  apiMode: boolean;
  actionApiEnabled: boolean;
  canExecute: boolean;
  envKey: string;
} {
  return {
    apiMode: deliveryApiSource === 'api',
    actionApiEnabled: deliveryActionApiEnabled,
    canExecute: deliveryApiSource === 'api' && deliveryActionApiEnabled,
    envKey: deliveryActionEnabledEnvKey,
  };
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

export async function prepareEnterpriseDeliveryAction(
  delivery: Pick<DeliveryRecord, 'deliveryId' | 'status' | 'availableActions'>,
  actionType: DeliveryActionType,
  sessionContext?: EnterpriseDeliverySessionContext,
): Promise<DeliveryActionFeedback> {
  const actionState = delivery.availableActions?.[actionType] ?? getDeliveryActionAvailability(delivery.status)[actionType];
  if (!actionState.enabled) {
    return {
      actionType,
      ok: false,
      message: actionState.reason ?? '当前状态暂不可执行该操作',
      actionExecuted: false,
    };
  }

  if (deliveryApiSource !== 'api') {
    await waitForMockLatency();
    return {
      actionType,
      ok: false,
      actionExecuted: false,
      message: deliveryActionPrepareOnlyMessageMap[actionType],
    };
  }

  if (!deliveryActionApiEnabled) {
    return {
      actionType,
      ok: false,
      actionExecuted: false,
      message: `${deliveryActionRuntimeUnavailableMessageMap[actionType]}（需开启 ${deliveryActionEnabledEnvKey}）`,
    };
  }

  try {
    ensureEnterpriseDeliverySessionContext(sessionContext);
    const request = buildDeliveryActionRequest(delivery.deliveryId, actionType);
    const result = await requestEnterpriseDeliveryApi<EnterpriseApplicationActionResultDto>(request.path, {
      method: request.method,
      body: JSON.stringify(request.body),
      cache: 'no-store',
      sessionContext,
    });
    return {
      actionType,
      ok: true,
      actionExecuted: true,
      message: deliveryActionSuccessMessageMap[actionType],
      detail: fromEnterpriseApplicationActionResultDto(result),
    };
  } catch (error) {
    return {
      actionType,
      ok: false,
      actionExecuted: false,
      message: error instanceof Error ? toReadableEnterpriseDeliveryApiError(error.message) : '操作失败',
    };
  }
}


function ensureEnterpriseDeliverySessionContext(
  sessionContext: EnterpriseDeliverySessionContext | undefined,
): asserts sessionContext is EnterpriseDeliverySessionContext {
  if (!sessionContext?.companyId || !sessionContext.accountId) {
    throw new Error('企业登录态失效，请重新登录后再查看简历');
  }
}

async function listEnterpriseDeliveriesFromApi(
  query: DeliveryListQuery,
  sessionContext: EnterpriseDeliverySessionContext,
): Promise<DeliveryListResult> {
  const queryParams = buildEnterpriseDeliveryApiListQuery(query);

  const data = await requestEnterpriseDeliveryApi<DeliveryApiListData | DeliveryApiListItemDto[]>(
    `/enterprise/applications?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  const items = Array.isArray(data) ? data : data.items ?? [];
  return {
    items: items.map(fromEnterpriseApplicationListItemDto),
    total: Array.isArray(data) ? data.length : data.pagination?.totalItems ?? data.total ?? items.length,
  };
}

export function buildEnterpriseDeliveryApiListQuery(query: DeliveryListQuery): URLSearchParams {
  const queryParams = new URLSearchParams({
    page: String(query.page ?? 1),
    pageSize: String(query.pageSize ?? 50),
    _: String(Date.now()),
  });

  appendTrimmedQueryParam(queryParams, 'keyword', query.keyword);
  appendTrimmedQueryParam(queryParams, 'candidateName', query.candidateName);
  appendTrimmedQueryParam(queryParams, 'jobTitle', query.jobTitle);
  appendSelectQueryParam(queryParams, 'status', query.status);

  // API 第二刀同时兼容 experience/education 与 resumeExperience/resumeEducation；企业端优先发送简历语义字段。
  if (appendSelectQueryParam(queryParams, 'resumeExperience', query.resumeExperience)) {
    appendSelectQueryParam(queryParams, 'experience', query.resumeExperience);
  }
  if (appendSelectQueryParam(queryParams, 'resumeEducation', query.resumeEducation)) {
    appendSelectQueryParam(queryParams, 'education', query.resumeEducation);
  }

  return queryParams;
}

function appendTrimmedQueryParam(queryParams: URLSearchParams, key: string, value: string | undefined): boolean {
  const normalizedValue = value?.trim();
  if (!normalizedValue) {
    return false;
  }

  queryParams.set(key, normalizedValue);
  return true;
}

function appendSelectQueryParam(
  queryParams: URLSearchParams,
  key: string,
  value: string | 'all' | undefined,
): boolean {
  if (!value || value === 'all') {
    return false;
  }

  queryParams.set(key, value);
  return true;
}

async function requestEnterpriseDeliveryApi<T>(
  path: string,
  init: RequestInit & { sessionContext: EnterpriseDeliverySessionContext },
): Promise<T> {
  const { sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseDeliveryApiUrl(path), {
    ...requestInit,
    headers: {
      'content-type': 'application/json',
      [enterpriseSessionHeaders.companyId]: sessionContext.companyId,
      [enterpriseSessionHeaders.accountId]: sessionContext.accountId,
      ...requestInit.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await resolveEnterpriseDeliveryApiErrorMessage(response));
  }

  const payload = await response.json() as DeliveryApiResponse<T>;
  if (!payload.success) {
    throw new Error(toReadableEnterpriseDeliveryApiError(payload.error?.message ?? '投递接口返回失败'));
  }
  if (payload.data === undefined) {
    throw new Error('投递接口缺少 data 字段');
  }

  return payload.data;
}

function fromEnterpriseApplicationListItemDto(dto: DeliveryApiListItemDto): DeliveryRecord {
  const applicationId = dto.applicationId;
  if (!applicationId) {
    throw new Error('投递接口缺少 applicationId');
  }

  const resumeSummary = dto.resumeSummary ?? {};
  const expectedCities = resumeSummary.cities ?? [];
  const rawStatus = dto.status ?? ApplicationStatus.Submitted;
  const status = getDeliveryDisplayStatus(rawStatus);
  const interviewState = getDeliveryInterviewStateForDisplay(rawStatus, dto.interviewStatus);
  return {
    deliveryId: applicationId,
    candidateName: resumeSummary.name ?? '未命名求职者',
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
    contactVisibilityNote: '联系方式按 API 授权脱敏展示。',
    latestNote: '真实状态历史待详情接口返回后展示。',
    statusNote: getDeliveryStatusNote(rawStatus),
  };
}

function fromEnterpriseApplicationDetailDto(dto: DeliveryApiDetailDto): DeliveryRecord {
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
    contactVisibilityNote: '联系方式按 API 授权脱敏展示；身份证号、残疾证号不进入企业端 view model。',
    latestNote: latestHistory?.remark ?? '暂无最新备注。',
    statusNote: getDeliveryStatusNote(dto.status ?? ApplicationStatus.Submitted),
  };
}

function fromEnterpriseApplicationActionResultDto(dto: EnterpriseApplicationActionResultDto): DeliveryRecord {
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

type MarkEnterpriseDeliveryActionRequest =
  | { remark?: string }
  | { reason?: string; remark?: string }
  | InviteEnterpriseApplicationInterviewRequestDto;

function buildDeliveryActionRequestBody(actionType: DeliveryActionType): MarkEnterpriseDeliveryActionRequest {
  switch (actionType) {
    case 'mark_suitable':
      return {};
    case 'mark_not_suitable':
      return {};
    case 'invite_interview':
      return {};
    default:
      return {};
  }
}

function formatStatusSource(source: DeliveryApiStatusSource | undefined): string {
  return source ? statusSourceLabelMap[source] : '系统';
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

function normalizeClientApiBaseUrl(value: string | undefined): string {
  if (!value) {
    return '';
  }

  const baseUrl = value.replace(/\/$/, '');
  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl;
  }

  return baseUrl.endsWith('/api') ? `${baseUrl}/v1` : `${baseUrl}/api/v1`;
}

function resolveEnterpriseDeliveryApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return deliveryApiBaseUrl ? `${deliveryApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

async function resolveEnterpriseDeliveryApiErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json() as { message?: string; error?: { message?: string } };
    return toReadableEnterpriseDeliveryApiError(
      payload.error?.message ?? payload.message ?? `投递接口请求失败：${response.status}`,
    );
  } catch {
    return `投递接口请求失败：${response.status}`;
  }
}

function toReadableEnterpriseDeliveryApiError(message: string): string {
  const normalizedMessage = message.toLowerCase();
  if (
    normalizedMessage.includes('internal server error')
    || normalizedMessage.includes('failed to fetch')
    || message.includes('500')
  ) {
    return '系统错误';
  }

  if (message.includes('scope') || message.includes('登录态')) {
    return '请重新登录';
  }

  if (message.includes('not found') || message.includes('404')) {
    return '简历不存在';
  }

  return '加载失败';
}

function formatDeliveryTime(value: string | undefined): string {
  return value?.replace('T', ' ').replace(/\.\d{3}Z$/, '') ?? '未记录';
}
