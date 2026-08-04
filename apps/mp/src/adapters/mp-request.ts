import { MP_API_BASE_URL, MP_API_TIMEOUT_MS } from './mp-config';
import { createMiniappRequestError, MP_REQUEST_DEFAULT_ERROR_TITLE, resolveMpRequestErrorTitle } from './mp-request-error';
import { recoverMiniappSessionFrom401 } from './miniapp-session-recovery';
import type { ApiResponse } from '@nuanyi/shared-kernel';

type MpRequestPayload = string | ArrayBuffer | object;
type MpRequestHeaders = Record<string, string>;

interface MpRequestOptions {
  path: string;
  auth?: 'protected' | 'anonymous';
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: MpRequestPayload;
  header?: MpRequestHeaders;
  timeoutMs?: number;
  errorTitle?: string;
  preserveErrorMessage?: boolean;
  notifyError?: boolean;
}

function normalizeBaseURL(baseURL: string) {
  return baseURL.replace(/\/$/, '');
}

export function buildMpRequestURL(path: string) {
  if (/^https?:\/\//i.test(path)) {
    return path;
  }

  const normalizedPath = path.startsWith('/') ? path : `/${path}`;
  return `${normalizeBaseURL(MP_API_BASE_URL)}${normalizedPath}`;
}

function showRequestError(title = MP_REQUEST_DEFAULT_ERROR_TITLE) {
  uni.showToast({ title, icon: 'none' });
}

function resolveResponseErrorTitle(data: unknown, fallbackTitle: string) {
  if (!data || typeof data !== 'object') {
    return fallbackTitle;
  }

  const error = (data as { error?: { message?: unknown } }).error;
  return typeof error?.message === 'string' && error.message.trim()
    ? error.message.trim()
    : fallbackTitle;
}

export function mpRequest<T>(options: MpRequestOptions): Promise<T> {
  return new Promise((resolve, reject) => {
    uni.request({
      url: buildMpRequestURL(options.path),
      method: options.method ?? 'GET',
      data: options.data,
      header: options.header,
      timeout: options.timeoutMs ?? MP_API_TIMEOUT_MS,
      success: (response) => {
        if (response.statusCode >= 200 && response.statusCode < 300) {
          resolve(response.data as T);
          return;
        }

        const fallbackTitle = resolveMpRequestErrorTitle(options.errorTitle, response.statusCode);
        const errorTitle = options.preserveErrorMessage
          ? resolveResponseErrorTitle(response.data, fallbackTitle)
          : fallbackTitle;
        if (options.notifyError !== false) {
          showRequestError(errorTitle);
        }
        if (response.statusCode === 401 && options.auth === 'protected') {
          recoverMiniappSessionFrom401();
        }
        reject(createMiniappRequestError(errorTitle, response.statusCode));
      },
      fail: () => {
        const errorTitle = resolveMpRequestErrorTitle(options.errorTitle);
        if (options.notifyError !== false) {
          showRequestError(errorTitle);
        }
        reject(createMiniappRequestError(errorTitle));
      }
    });
  });
}

export async function mpRequestData<T>(options: MpRequestOptions): Promise<T> {
  const response = await mpRequest<ApiResponse<T>>(options);
  if (!response.success) {
    throw new Error(options.errorTitle ?? MP_REQUEST_DEFAULT_ERROR_TITLE);
  }
  return response.data;
}
