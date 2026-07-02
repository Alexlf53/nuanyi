import {
  InterviewStatus,
  type InterviewActionRequestDto,
  type InterviewActionResultDto,
  interviewStatusLabelMap,
  interviewStatusMeta,
  type EnterpriseInterviewDetailDto,
  type EnterpriseInterviewListItemDto,
  type EnterpriseSession,
  type InterviewStatusHistoryDto,
  type PageResponseDto,
  type ReinviteEnterpriseApplicationInterviewResultDto,
} from '@nuanyi/shared-kernel';
import {
  findMockInterviewDetail,
  getMockInterviewDetail,
  listMockInterviewRecords,
  waitForMockLatency,
} from './interview-mock';

import type {
  EnterpriseInterviewSessionContext,
  ExecutableInterviewActionKey,
  InterviewActionFeedback,
  InterviewDetail,
  InterviewListQuery,
  InterviewMethod,
  InterviewRecord,
  InterviewTimelineItem,
} from './interview-contract';
import {
  getInterviewActionDescriptors,
  getInterviewApiFieldGapPolicy,
} from './interview-policy';

export type {
  EnterpriseInterviewSessionContext,
  ExecutableInterviewActionKey,
  InterviewActionDescriptor,
  InterviewActionFeedback,
  InterviewActionKey,
  InterviewApiFieldGapPolicy,
  InterviewDetail,
  InterviewListQuery,
  InterviewMethod,
  InterviewRecord,
  InterviewReinviteFormGapPolicy,
  InterviewStatusPresentation,
  InterviewSummaryMetric,
  InterviewTimelineItem,
} from './interview-contract';
export {
  interviewStatusOptions,
  interviewMethodOptions,
  getInterviewApiFieldGapPolicy,
  getInterviewReinviteFormGapPolicy,
  getInterviewStatusPresentation,
  getInterviewMethodLabel,
  getInterviewActionDescriptors,
  getInterviewSummaryMetrics,
  getTodayInterviewAgenda,
  isReinvitableInterviewStatus,
  isExecutableInterviewActionKey,
} from './interview-policy';
export { interviewRecentTimelineItems } from './interview-mock';

interface InterviewApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

const interviewApiSource =
  process.env.NEXT_PUBLIC_ENTERPRISE_INTERVIEW_API_SOURCE === 'mock' ? 'mock' : 'api';

const interviewApiBaseUrl = normalizeClientApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

const interviewActionEnabledEnvKey = 'NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED';
const interviewActionApiEnabled =
  process.env.NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED === 'true';

const enterpriseSessionHeaders = {
  companyId: 'x-enterprise-session-company-id',
  accountId: 'x-enterprise-session-account-id',
} as const;

const interviewActionEndpointMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: 'cancel',
  mark_pending_interview: 'mark-pending-interview',
  mark_completed: 'complete',
  mark_passed: 'mark-passed',
  mark_not_passed: 'mark-not-passed',
  reinvite: 'reinvite',
};

const interviewActionPrepareOnlyMessageMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: '取消邀约待 API 开关启用',
  mark_pending_interview: '转待面试待 API 开关启用',
  mark_completed: '标记已完成待 API 开关启用',
  mark_passed: '面试通过待 API 开关启用',
  mark_not_passed: '暂未通过待 API 开关启用',
  reinvite: '再次邀约待 API 开关启用',
};

const interviewActionRuntimeUnavailableMessageMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: '取消邀约暂未接入，请稍后再试',
  mark_pending_interview: '转待面试暂未接入，请稍后再试',
  mark_completed: '标记已完成暂未接入，请稍后再试',
  mark_passed: '面试通过暂未接入，请稍后再试',
  mark_not_passed: '暂未通过暂未接入，请稍后再试',
  reinvite: '再次邀约暂未接入，请稍后再试',
};

const interviewActionSuccessMessageMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: '已取消邀约',
  mark_pending_interview: '已转为待面试',
  mark_completed: '已标记为已完成',
  mark_passed: '已记录为面试通过',
  mark_not_passed: '已记录为暂未通过',
  reinvite: '已再次发起面试邀约',
};

export function createEnterpriseInterviewSessionContext(
  session: EnterpriseSession,
): EnterpriseInterviewSessionContext {
  return {
    companyId: session.company.id,
    accountId: session.account.id,
  };
}

export async function listInterviewRecords(
  query: InterviewListQuery = {},
  sessionContext?: EnterpriseInterviewSessionContext,
): Promise<InterviewRecord[]> {
  if (interviewApiSource === 'api') {
    ensureEnterpriseInterviewSessionContext(sessionContext);
    return listInterviewRecordsFromApi(query, sessionContext);
  }

  return listMockInterviewRecords(query, matchesInterviewQuery);
}

export async function getInterviewDetail(
  interviewId: string,
  sessionContext?: EnterpriseInterviewSessionContext,
): Promise<InterviewDetail> {
  if (interviewApiSource === 'api') {
    ensureEnterpriseInterviewSessionContext(sessionContext);
    const detail = await requestEnterpriseInterviewApi<EnterpriseInterviewDetailDto>(
      `/enterprise/interviews/${interviewId}`,
      {
        method: 'GET',
        cache: 'no-store',
        sessionContext,
      },
    );
    return fromEnterpriseInterviewDetailDto(detail);
  }

  return getMockInterviewDetail(interviewId);
}

export function mapEnterpriseInterviewDtoForTypecheck(dto: EnterpriseInterviewDetailDto): InterviewDetail {
  return fromEnterpriseInterviewDetailDto(dto);
}

export function getInterviewReadSource(): 'api' | 'mock' {
  return interviewApiSource;
}

export function getInterviewActionRequestPath(
  interviewId: string,
  actionKey: ExecutableInterviewActionKey,
): string {
  return `/enterprise/interviews/${interviewId}/actions/${interviewActionEndpointMap[actionKey]}`;
}

export function buildInterviewActionRequest(
  interviewId: string,
  actionKey: ExecutableInterviewActionKey,
): {
  path: string;
  method: 'POST';
  body: InterviewActionRequestDto;
} {
  return {
    path: getInterviewActionRequestPath(interviewId, actionKey),
    method: 'POST',
    body: buildInterviewActionRequestBody(actionKey),
  };
}

export function getInterviewActionExecutionReadiness(): {
  apiMode: boolean;
  actionApiEnabled: boolean;
  canExecute: boolean;
  envKey: string;
} {
  return {
    apiMode: interviewApiSource === 'api',
    actionApiEnabled: interviewActionApiEnabled,
    canExecute: interviewApiSource === 'api' && interviewActionApiEnabled,
    envKey: interviewActionEnabledEnvKey,
  };
}

export async function executeEnterpriseInterviewAction(
  interview: Pick<InterviewRecord, 'interviewId' | 'status'>,
  actionKey: ExecutableInterviewActionKey,
  sessionContext?: EnterpriseInterviewSessionContext,
): Promise<InterviewActionFeedback> {
  const actionDescriptor = getInterviewActionDescriptors(interview.status).find((item) => item.key === actionKey);
  if (!actionDescriptor) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: '当前状态暂不可执行该操作',
    };
  }

  if (actionDescriptor.disabled) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: actionDescriptor.disabledReason || '当前状态暂不可执行该操作',
    };
  }

  if (interviewApiSource !== 'api') {
    await waitForMockLatency();
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: interviewActionPrepareOnlyMessageMap[actionKey],
    };
  }

  if (!interviewActionApiEnabled) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: `${interviewActionRuntimeUnavailableMessageMap[actionKey]}（需开启 ${interviewActionEnabledEnvKey}）`,
    };
  }

  try {
    ensureEnterpriseInterviewSessionContext(sessionContext);
    const request = buildInterviewActionRequest(interview.interviewId, actionKey);
    const result = actionKey === 'reinvite'
      ? await requestEnterpriseInterviewApi<ReinviteEnterpriseApplicationInterviewResultDto>(request.path, {
        method: request.method,
        body: JSON.stringify(request.body),
        cache: 'no-store',
        sessionContext,
      })
      : await requestEnterpriseInterviewApi<InterviewActionResultDto>(request.path, {
        method: request.method,
        body: JSON.stringify(request.body),
        cache: 'no-store',
        sessionContext,
      });

    const nextInterview = resolveInterviewActionResult(result);

    return {
      actionKey,
      ok: true,
      actionExecuted: true,
      message: interviewActionSuccessMessageMap[actionKey],
      nextInterviewId: nextInterview.interviewId,
      interviewStatus: nextInterview.status,
    };
  } catch (error) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: error instanceof Error ? toReadableEnterpriseInterviewActionError(error.message) : '操作失败',
    };
  }
}

function ensureEnterpriseInterviewSessionContext(
  sessionContext: EnterpriseInterviewSessionContext | undefined,
): asserts sessionContext is EnterpriseInterviewSessionContext {
  if (!sessionContext?.companyId || !sessionContext.accountId) {
    throw new Error('企业登录态失效，请重新登录后再查看面试');
  }
}

async function listInterviewRecordsFromApi(
  query: InterviewListQuery,
  sessionContext: EnterpriseInterviewSessionContext,
): Promise<InterviewRecord[]> {
  const queryParams = buildEnterpriseInterviewApiListQuery(query);
  const data = await requestEnterpriseInterviewApi<PageResponseDto<EnterpriseInterviewListItemDto>>(
    `/enterprise/interviews?${queryParams.toString()}`,
    {
      method: 'GET',
      cache: 'no-store',
      sessionContext,
    },
  );

  return data.items
    .map(fromEnterpriseInterviewListItemDto)
    .filter((record) => matchesInterviewQuery(record, query));
}

export function buildEnterpriseInterviewApiListQuery(query: InterviewListQuery): URLSearchParams {
  const queryParams = new URLSearchParams({
    page: '1',
    pageSize: '50',
    _: String(Date.now()),
  });

  appendTrimmedQueryParam(queryParams, 'keyword', query.keyword);
  appendSelectQueryParam(queryParams, 'status', query.status);

  return queryParams;
}

async function requestEnterpriseInterviewApi<T>(
  path: string,
  init: RequestInit & { sessionContext: EnterpriseInterviewSessionContext },
): Promise<T> {
  const { sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseInterviewApiUrl(path), {
    ...requestInit,
    headers: {
      'content-type': 'application/json',
      [enterpriseSessionHeaders.companyId]: sessionContext.companyId,
      [enterpriseSessionHeaders.accountId]: sessionContext.accountId,
      ...requestInit.headers,
    },
  });

  if (!response.ok) {
    throw new Error(await resolveEnterpriseInterviewApiErrorMessage(response));
  }

  const payload = await response.json() as InterviewApiResponse<T>;
  if (!payload.success) {
    throw new Error(toReadableEnterpriseInterviewApiError(payload.error?.message ?? '面试接口返回失败'));
  }
  if (payload.data === undefined) {
    throw new Error('面试接口缺少 data 字段');
  }

  return payload.data;
}

function fromEnterpriseInterviewListItemDto(dto: EnterpriseInterviewListItemDto): InterviewRecord {
  const interviewId = dto.interviewId;
  if (!interviewId) {
    throw new Error('面试接口缺少 interviewId');
  }

  const detail = findMockInterviewDetail(interviewId);
  const fieldGapPolicy = getInterviewApiFieldGapPolicy();
  return {
    interviewId,
    candidateName: dto.candidate?.name ?? detail?.candidateName ?? '未命名求职者',
    jobTitle: dto.job?.title ?? detail?.jobTitle ?? '未命名职位',
    method: normalizeInterviewMethod(dto.contactMethod ?? detail?.method),
    scheduledAt: formatInterviewDateTime(dto.scheduledAt ?? detail?.scheduledAt),
    status: dto.status,
    owner: detail?.owner ?? fieldGapPolicy.ownerLabelFallback,
    round: detail?.round ?? fieldGapPolicy.roundLabelFallback,
  };
}

function fromEnterpriseInterviewDetailDto(dto: EnterpriseInterviewDetailDto): InterviewDetail {
  const interviewId = dto.interviewId;
  if (!interviewId) {
    throw new Error('面试详情接口缺少 interviewId');
  }

  const detail = findMockInterviewDetail(interviewId);
  const latestHistory = dto.statusHistory.at(-1);
  const fieldGapPolicy = getInterviewApiFieldGapPolicy();

  return {
    interviewId,
    candidateName: dto.candidate?.name ?? detail?.candidateName ?? '未命名求职者',
    jobTitle: dto.job?.title ?? detail?.jobTitle ?? '未命名职位',
    companyName: dto.company?.companyName ?? detail?.companyName ?? fieldGapPolicy.companyLabelFallback,
    owner: detail?.owner ?? fieldGapPolicy.ownerLabelFallback,
    interviewerName: dto.contactName
      ?? detail?.interviewerName
      ?? detail?.contactName
      ?? fieldGapPolicy.interviewerLabelFallback,
    interviewerMobile: dto.contactPhone
      ?? detail?.interviewerMobile
      ?? detail?.contactPhone
      ?? fieldGapPolicy.interviewerPhoneFallback,
    method: normalizeInterviewMethod(dto.contactMethod ?? detail?.method),
    scheduledAt: formatInterviewDateTime(dto.scheduledAt ?? detail?.scheduledAt),
    status: dto.status,
    round: detail?.round ?? fieldGapPolicy.roundLabelFallback,
    locationLabel: dto.addressOrLink ?? detail?.locationLabel ?? fieldGapPolicy.locationLabelFallback,
    contactName: dto.contactName ?? detail?.contactName ?? fieldGapPolicy.contactLabelFallback,
    contactPhone: dto.contactPhone ?? detail?.contactPhone ?? fieldGapPolicy.contactPhoneFallback,
    remark: dto.remark ?? detail?.remark ?? '暂无备注',
    statusDescription: interviewStatusMeta[dto.status].description,
    latestNote: latestHistory?.remark ?? detail?.latestNote ?? '暂无最近动态',
    history: dto.statusHistory?.length
      ? dto.statusHistory.map(fromInterviewStatusHistoryDto)
      : (detail?.history ?? []),
  };
}

function fromInterviewStatusHistoryDto(history: InterviewStatusHistoryDto): InterviewTimelineItem {
  return {
    key: history.historyId,
    status: history.toStatus,
    occurredAt: formatInterviewDateTime(history.createdAt),
    content: history.remark?.trim() || buildInterviewHistoryContent(history.toStatus),
  };
}

function buildInterviewHistoryContent(status: InterviewStatus): string {
  return `面试状态更新为${interviewStatusLabelMap[status]}。`;
}

function matchesInterviewQuery(record: InterviewRecord, query: InterviewListQuery): boolean {
  const keyword = query.keyword?.trim();
  const matchesKeyword = keyword
    ? [record.candidateName, record.jobTitle, record.owner].some((value) => value.includes(keyword))
    : true;
  const matchesStatus = query.status && query.status !== 'all' ? record.status === query.status : true;
  const matchesMethod = query.method && query.method !== 'all' ? record.method === query.method : true;

  return matchesKeyword && matchesStatus && matchesMethod;
}

function resolveInterviewActionResult(
  result: InterviewActionResultDto | ReinviteEnterpriseApplicationInterviewResultDto,
) {
  return 'previousInterview' in result ? result.interview : result.interview;
}

function buildInterviewActionRequestBody(actionKey: ExecutableInterviewActionKey): InterviewActionRequestDto {
  switch (actionKey) {
    case 'cancel_invitation':
    case 'mark_pending_interview':
    case 'mark_completed':
    case 'mark_passed':
    case 'mark_not_passed':
    case 'reinvite':
      return {};
    default:
      return {};
  }
}

function normalizeInterviewMethod(value: string | InterviewMethod | undefined): InterviewMethod {
  switch (value) {
    case 'online':
    case 'video':
      return 'video';
    case 'onsite':
      return 'onsite';
    case 'phone':
      return 'phone';
    default:
      return 'video';
  }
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

function resolveEnterpriseInterviewApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return interviewApiBaseUrl ? `${interviewApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

async function resolveEnterpriseInterviewApiErrorMessage(response: Response): Promise<string> {
  try {
    const payload = await response.json() as { message?: string; error?: { message?: string } };
    return toReadableEnterpriseInterviewApiError(
      payload.error?.message ?? payload.message ?? `面试接口请求失败：${response.status}`,
    );
  } catch {
    return `面试接口请求失败：${response.status}`;
  }
}

function toReadableEnterpriseInterviewApiError(message: string): string {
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
    return '面试不存在';
  }

  return '加载失败';
}

function toReadableEnterpriseInterviewActionError(message: string): string {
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
    return '面试不存在';
  }

  if (message.includes('transition is not available') || message.includes('reinvite is not available')) {
    return '当前状态暂不可执行该操作';
  }

  if (message.includes('Invalid interview status')) {
    return '面试状态异常，请刷新后重试';
  }

  return '操作失败';
}

function formatInterviewDateTime(value: string | undefined): string {
  if (!value) {
    return '待安排';
  }

  return value.replace('T', ' ').replace(/\.\d{3}Z$/, '');
}
