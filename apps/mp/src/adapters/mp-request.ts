import { MP_API_BASE_URL, MP_API_TIMEOUT_MS } from './mp-config';
import { MP_REQUEST_DEFAULT_ERROR_TITLE, resolveMpRequestErrorTitle } from './mp-request-error';

type MpRequestPayload = string | ArrayBuffer | object;
type MpRequestHeaders = Record<string, string>;

interface MpRequestOptions {
  path: string;
  method?: 'GET' | 'POST' | 'PUT' | 'DELETE';
  data?: MpRequestPayload;
  header?: MpRequestHeaders;
  timeoutMs?: number;
  errorTitle?: string;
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

        const errorTitle = resolveMpRequestErrorTitle(options.errorTitle, response.statusCode);
        showRequestError(errorTitle);
        reject(new Error(errorTitle));
      },
      fail: () => {
        const errorTitle = resolveMpRequestErrorTitle(options.errorTitle);
        showRequestError(errorTitle);
        reject(new Error(errorTitle));
      }
    });
  });
}
