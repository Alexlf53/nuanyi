export const MP_REQUEST_DEFAULT_ERROR_TITLE = '网络异常，请稍后重试';

export function resolveMpRequestErrorTitle(title?: string) {
  return title && title.trim().length > 0 ? title.trim() : MP_REQUEST_DEFAULT_ERROR_TITLE;
}
