import type { LeadPoolListQuery } from './lead-pool-contract';
import {
  ADMIN_SESSION_ACCOUNT_HEADER,
  LEAD_POOL_API_BASE_PATH,
  LeadPoolApiError,
} from './lead-pool-policy';

export type PageResponseDto<TItem> = {
  items: TItem[];
  pagination?: {
    page?: number;
    pageSize?: number;
    total?: number;
    totalItems?: number;
    totalPages?: number;
  };
};

type ApiResponseEnvelope<T> = {
  success: true;
  data: T;
};

type ApiErrorBody = {
  success?: false;
  message?: string | string[];
  error?: string;
  statusCode?: number;
};

const DEMO_ADMIN_SESSION_ACCOUNT_ID = 'platform-auditor-demo';

function getApiBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? '';

  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl.slice(0, -3);
  }

  return baseUrl;
}

function buildApiUrl(path: string) {
  return `${getApiBaseUrl()}${LEAD_POOL_API_BASE_PATH}${path}`;
}

function getAdminSessionAccountId() {
  return process.env.NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID ?? DEMO_ADMIN_SESSION_ACCOUNT_ID;
}

export function buildApplicationLeadListPath(path: string, query: LeadPoolListQuery) {
  const params = new URLSearchParams();
  const page = query.page ?? 1;
  const pageSize = query.pageSize ?? 10;
  const keyword = query.keyword?.trim();

  if (keyword) {
    params.set('keyword', keyword);
    params.set('candidateNameOrMobile', keyword);
  }
  if (query.companyName?.trim()) {
    params.set('companyName', query.companyName.trim());
  }
  if (query.jobTitle?.trim()) {
    params.set('jobTitle', query.jobTitle.trim());
  }
  if (query.leadStatus && query.leadStatus !== 'all') {
    params.set('status', query.leadStatus);
  }
  if (query.city && query.city !== 'all') {
    params.set('city', query.city);
  }
  if (query.dateRange) {
    params.set('submittedFrom', query.dateRange[0]);
    params.set('submittedTo', query.dateRange[1]);
  }
  params.set('page', String(page));
  params.set('pageSize', String(pageSize));

  const queryString = params.toString();

  return queryString ? `${path}?${queryString}` : path;
}

async function readErrorMessage(response: Response) {
  try {
    const body = (await response.json()) as ApiErrorBody;

    if (Array.isArray(body.message)) {
      return body.message.join('；');
    }

    return body.message ?? body.error ?? `请求失败（${response.status}）`;
  } catch {
    return `请求失败（${response.status}）`;
  }
}

function isApiResponseEnvelope<T>(value: unknown): value is ApiResponseEnvelope<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    'data' in value &&
    (value as { success?: unknown }).success === true
  );
}

export async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new LeadPoolApiError(await readErrorMessage(response), response.status);
  }

  const body = (await response.json()) as unknown;

  if (!isApiResponseEnvelope<T>(body)) {
    throw new LeadPoolApiError('接口响应格式错误', 502);
  }

  return body.data;
}
