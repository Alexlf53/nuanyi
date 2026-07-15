import { resolveEnterpriseApiError } from './enterprise-api-error';
import {
  ENTERPRISE_SESSION_ACCOUNT_HEADER,
  ENTERPRISE_SESSION_COMPANY_HEADER,
  getEnterpriseAuthSessionFromBrowser,
  getEnterpriseBearerHeaders,
} from './enterprise-session';

export interface EnterpriseApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

export interface EnterpriseApiSessionContext {
  token?: string;
  companyId?: string;
  companyName?: string;
  companyAuthStatus?: string;
  accountId?: string;
}

const enterpriseApiBaseUrl = resolveEnterpriseApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

const ENTERPRISE_SESSION_COMPANY_NAME_HEADER = 'x-enterprise-session-company-name';
const ENTERPRISE_SESSION_COMPANY_AUTH_STATUS_HEADER = 'x-enterprise-session-company-auth-status';

export async function requestEnterpriseApi<T>(
  path: string,
  init: RequestInit & { fallbackMessage: string; sessionContext?: EnterpriseApiSessionContext },
): Promise<EnterpriseApiResponse<T>> {
  const { fallbackMessage, sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseApiUrl(path), {
    ...requestInit,
    headers: buildEnterpriseApiHeaders(requestInit.headers, sessionContext),
  });

  if (!response.ok) {
    throw await resolveEnterpriseApiError(response, fallbackMessage);
  }

  return response.json() as Promise<EnterpriseApiResponse<T>>;
}

export function buildEnterpriseApiHeaders(
  inputHeaders: HeadersInit | undefined,
  sessionContext?: EnterpriseApiSessionContext,
): HeadersInit {
  const headers = {
    'content-type': 'application/json',
    ...toHeaderRecord(inputHeaders),
  };
  const token = sessionContext?.token ?? readEnterpriseBrowserToken();

  if (token) {
    return {
      ...headers,
      ...getEnterpriseBearerHeaders({ token }),
    };
  }

  return {
    ...headers,
    ...(sessionContext?.companyId ? { [ENTERPRISE_SESSION_COMPANY_HEADER]: sessionContext.companyId } : {}),
    ...(sessionContext?.accountId ? { [ENTERPRISE_SESSION_ACCOUNT_HEADER]: sessionContext.accountId } : {}),
    ...(sessionContext?.companyName
      ? { [ENTERPRISE_SESSION_COMPANY_NAME_HEADER]: encodeURIComponent(sessionContext.companyName) }
      : {}),
    ...(sessionContext?.companyAuthStatus
      ? { [ENTERPRISE_SESSION_COMPANY_AUTH_STATUS_HEADER]: sessionContext.companyAuthStatus }
      : {}),
  };
}

export function resolveEnterpriseApiBaseUrl(value: string | undefined): string {
  if (!value) {
    return '';
  }

  const baseUrl = value.replace(/\/$/, '');
  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl;
  }

  return baseUrl.endsWith('/api') ? `${baseUrl}/v1` : `${baseUrl}/api/v1`;
}

export function resolveEnterpriseApiUrl(path: string): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  return enterpriseApiBaseUrl ? `${enterpriseApiBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

function readEnterpriseBrowserToken(): string | undefined {
  if (typeof document === 'undefined') {
    return undefined;
  }

  try {
    return getEnterpriseAuthSessionFromBrowser().token;
  } catch {
    return undefined;
  }
}

function toHeaderRecord(headers: HeadersInit | undefined): Record<string, string> {
  if (!headers) {
    return {};
  }

  if (headers instanceof Headers) {
    return Object.fromEntries(headers.entries());
  }

  if (Array.isArray(headers)) {
    return Object.fromEntries(headers);
  }

  return Object.fromEntries(
    Object.entries(headers).map(([key, value]) => [key, String(value)]),
  );
}
