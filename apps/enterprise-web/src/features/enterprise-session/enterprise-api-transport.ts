import {
  ENTERPRISE_NETWORK_BUSY_MESSAGE,
  EnterpriseApiError,
  createEnterpriseApiError,
  isEnterpriseNetworkUnavailableError,
  resolveEnterpriseApiError,
} from './enterprise-api-error';
import {
  clearEnterpriseSession,
  getEnterpriseAuthSessionFromBrowser,
  getEnterpriseBearerHeaders,
} from './enterprise-session';

export interface EnterpriseApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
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

export interface EnterpriseApiRequestOptions {
  baseUrl?: string;
}

const enterpriseApiBaseUrl = resolveEnterpriseApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);
let enterpriseLoginRecoveryStarted = false;
export const ENTERPRISE_NETWORK_UNAVAILABLE_EVENT = 'nuanyi:enterprise-network-unavailable';

/** Test-only isolation hook; browser navigation naturally resets this module state. */
export function __resetEnterpriseLoginRecoveryForTests() {
  enterpriseLoginRecoveryStarted = false;
}

export async function requestEnterpriseApi<T>(
  path: string,
  init: RequestInit & { fallbackMessage?: string; sessionContext?: EnterpriseApiSessionContext } & EnterpriseApiRequestOptions,
): Promise<EnterpriseApiResponse<T>> {
  const { fallbackMessage, sessionContext, baseUrl, ...requestInit } = init;
  const errorMessage = fallbackMessage ?? ENTERPRISE_NETWORK_BUSY_MESSAGE;
  let response: Response;
  try {
    response = await fetch(resolveEnterpriseApiUrl(path, baseUrl), {
      ...requestInit,
      headers: buildEnterpriseApiHeaders(requestInit.headers, sessionContext),
    });
  } catch {
    const error = createEnterpriseApiError({ fallbackMessage: errorMessage });
    notifyEnterpriseNetworkUnavailable(error);
    throw error;
  }

  if (!response.ok) {
    const error = await resolveEnterpriseApiError(response, errorMessage);
    handleEnterpriseLoginExpired(error);
    notifyEnterpriseNetworkUnavailable(error);
    throw error;
  }

  return response.json() as Promise<EnterpriseApiResponse<T>>;
}

export async function requestEnterpriseApiData<T>(
  path: string,
  init: RequestInit & { fallbackMessage?: string; sessionContext?: EnterpriseApiSessionContext } & EnterpriseApiRequestOptions,
): Promise<T> {
  const payload = await requestEnterpriseApi<T>(path, init);
  if (!payload.success || payload.data === undefined) {
    const error = createEnterpriseApiError({
      code: payload.error?.code,
      fallbackMessage: init.fallbackMessage ?? ENTERPRISE_NETWORK_BUSY_MESSAGE,
    });
    handleEnterpriseLoginExpired(error);
    notifyEnterpriseNetworkUnavailable(error);
    throw error;
  }

  return payload.data;
}

export async function requestEnterpriseApiDataWithError<T>(
  path: string,
  init: RequestInit & { fallbackMessage: string; sessionContext?: EnterpriseApiSessionContext; mapError: (message: string) => string } & EnterpriseApiRequestOptions,
): Promise<T> {
  const { mapError, ...requestInit } = init;
  try {
    return await requestEnterpriseApiData<T>(path, requestInit);
  } catch (error) {
    if (error instanceof EnterpriseApiError) throw error;
    if (error instanceof Error) throw new Error(mapError(error.message));
    throw error;
  }
}

export async function requestEnterpriseApiFile(
  path: string,
  init: RequestInit & { fallbackMessage: string; sessionContext?: EnterpriseApiSessionContext } & EnterpriseApiRequestOptions,
): Promise<Blob> {
  const { fallbackMessage, sessionContext, baseUrl, ...requestInit } = init;
  let response: Response;
  try {
    response = await fetch(resolveEnterpriseApiUrl(path, baseUrl), {
      ...requestInit,
      headers: buildEnterpriseApiHeaders(requestInit.headers, sessionContext),
    });
  } catch {
    const error = createEnterpriseApiError({ fallbackMessage });
    notifyEnterpriseNetworkUnavailable(error);
    throw error;
  }

  if (!response.ok) {
    const error = await resolveEnterpriseApiError(response, fallbackMessage);
    handleEnterpriseLoginExpired(error);
    notifyEnterpriseNetworkUnavailable(error);
    throw error;
  }

  return response.blob();
}

function notifyEnterpriseNetworkUnavailable(error: ReturnType<typeof createEnterpriseApiError>) {
  if (!isEnterpriseNetworkUnavailableError(error) || typeof window === 'undefined' || !('dispatchEvent' in window)) {
    return;
  }

  window.dispatchEvent(new Event(ENTERPRISE_NETWORK_UNAVAILABLE_EVENT));
}

export function buildEnterpriseApiHeaders(
  inputHeaders: HeadersInit | undefined,
  sessionContext?: EnterpriseApiSessionContext,
): HeadersInit {
  const headers = {
    'content-type': 'application/json',
    ...toHeaderRecord(inputHeaders),
  };
  const browserSession = sessionContext?.token ? undefined : readEnterpriseBrowserSession();
  const token = sessionContext?.token ?? browserSession?.token;
  const companyId = sessionContext?.companyId ?? browserSession?.companyId;
  const accountId = sessionContext?.accountId ?? browserSession?.accountId;

  return {
    ...headers,
    ...(token ? getEnterpriseBearerHeaders({ token }) : {}),
    ...(companyId ? { 'x-enterprise-session-company-id': companyId } : {}),
    ...(accountId ? { 'x-enterprise-session-account-id': accountId } : {}),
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

export function resolveEnterpriseApiUrl(path: string, baseUrl = enterpriseApiBaseUrl): string {
  const apiPath = path.startsWith('/') ? path : `/${path}`;
  const resolvedBaseUrl = baseUrl ? resolveEnterpriseApiBaseUrl(baseUrl) : '';
  if (apiPath.startsWith('/api/v1/')) {
    return resolvedBaseUrl ? `${resolvedBaseUrl}${apiPath.slice('/api/v1'.length)}` : apiPath;
  }
  return resolvedBaseUrl ? `${resolvedBaseUrl}${apiPath}` : `/api/v1${apiPath}`;
}

function readEnterpriseBrowserSession() {
  if (typeof document === 'undefined') {
    return undefined;
  }

  try {
    return getEnterpriseAuthSessionFromBrowser();
  } catch {
    return undefined;
  }
}

function handleEnterpriseLoginExpired(error: ReturnType<typeof createEnterpriseApiError>) {
  if (error.status !== 401 || typeof window === 'undefined' || enterpriseLoginRecoveryStarted) {
    return;
  }

  enterpriseLoginRecoveryStarted = true;
  clearEnterpriseSession();
  window.location.assign('/login');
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
