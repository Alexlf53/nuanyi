import {
  type EnterpriseApplicationActionResultDto,
  type EnterpriseSession,
  type InviteEnterpriseApplicationInterviewRequestDto,
} from '@nuanyi/shared-kernel';

import type {
  DeliveryActionFeedback,
  DeliveryActionType,
  DeliveryListQuery,
  DeliveryListResult,
  DeliveryRecord,
  EnterpriseDeliverySessionContext,
} from './delivery-contract';
import {
  getMockDeliveryRecord,
  listMockDeliveries,
  waitForMockLatency,
} from './delivery-mock';
import {
  type DeliveryApiDetailDto,
  type DeliveryApiListItemDto,
  fromEnterpriseApplicationActionResultDto,
  fromEnterpriseApplicationDetailDto,
  fromEnterpriseApplicationListItemDto,
} from './delivery-mapper';
import {
  getDeliveryActionAvailability,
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
export {
  mapEnterpriseApplicationDtoForTypecheck,
  normalizeDeliveryHighestEducation,
  normalizeDeliveryWorkYears,
} from './delivery-mapper';

type DeliveryApiSource = 'mock' | 'api';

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
