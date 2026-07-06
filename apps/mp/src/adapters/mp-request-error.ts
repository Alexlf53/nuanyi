export const MP_REQUEST_DEFAULT_ERROR_TITLE = '网络异常，请稍后重试';
export const MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE = '请重新进入小程序后再试';
export const MP_REQUEST_FORBIDDEN_ERROR_TITLE = '当前账号暂不能进行此操作';

export function resolveMpRequestErrorTitle(title?: string, statusCode?: number) {
  if (statusCode === 401) {
    return MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE;
  }

  if (statusCode === 403) {
    return MP_REQUEST_FORBIDDEN_ERROR_TITLE;
  }

  return title && title.trim().length > 0 ? title.trim() : MP_REQUEST_DEFAULT_ERROR_TITLE;
}
