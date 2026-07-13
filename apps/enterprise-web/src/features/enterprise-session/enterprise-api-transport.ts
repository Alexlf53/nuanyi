import { resolveEnterpriseApiError } from './enterprise-api-error';

export interface EnterpriseApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

const enterpriseApiBaseUrl = resolveEnterpriseApiBaseUrl(
  process.env.NEXT_PUBLIC_API_BASE_URL ?? process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL,
);

export async function requestEnterpriseApi<T>(
  path: string,
  init: RequestInit & { fallbackMessage: string },
): Promise<EnterpriseApiResponse<T>> {
  const { fallbackMessage, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseApiUrl(path), {
    ...requestInit,
    headers: {
      'content-type': 'application/json',
      ...requestInit.headers,
    },
  });

  if (!response.ok) {
    throw await resolveEnterpriseApiError(response, fallbackMessage);
  }

  return response.json() as Promise<EnterpriseApiResponse<T>>;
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
