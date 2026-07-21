export const MP_REQUEST_DEFAULT_ERROR_TITLE = '网络异常，请稍后重试';
export const MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE = '请重新进入小程序后再试';
export const MP_REQUEST_FORBIDDEN_ERROR_TITLE = '当前账号暂不能进行此操作';

export type MiniappRequestErrorKind = 'unauthenticated' | 'forbidden' | 'server' | 'network';

export class MiniappRequestError extends Error {
  readonly kind: MiniappRequestErrorKind;
  readonly statusCode?: number;

  constructor(message: string, kind: MiniappRequestErrorKind, statusCode?: number) {
    super(message);
    this.name = 'MiniappRequestError';
    this.kind = kind;
    this.statusCode = statusCode;
  }
}

export function createMiniappRequestError(message: string, statusCode?: number) {
  const kind: MiniappRequestErrorKind = statusCode === 401
    ? 'unauthenticated'
    : statusCode === 403
      ? 'forbidden'
      : statusCode !== undefined && statusCode >= 500
        ? 'server'
        : 'network';
  return new MiniappRequestError(message, kind, statusCode);
}

export function createMiniappUnauthenticatedError(message = '请先登录') {
  return new MiniappRequestError(message, 'unauthenticated', 401);
}

export function resolveMpRequestErrorTitle(title?: string, statusCode?: number) {
  if (statusCode === 401) {
    return MP_REQUEST_UNAUTHENTICATED_ERROR_TITLE;
  }

  if (statusCode === 403) {
    return MP_REQUEST_FORBIDDEN_ERROR_TITLE;
  }

  return title && title.trim().length > 0 ? title.trim() : MP_REQUEST_DEFAULT_ERROR_TITLE;
}
