export type EnterpriseApiErrorKind = 'login' | 'permission' | 'unavailable';

export const ENTERPRISE_NETWORK_BUSY_MESSAGE = '网络繁忙，刷新重试';
export const ENTERPRISE_PERMISSION_DENIED_MESSAGE = '暂无权限，请联系管理员';

export class EnterpriseApiError extends Error {
  constructor(
    readonly kind: EnterpriseApiErrorKind,
    message: string,
    readonly status?: number,
    readonly code?: string,
  ) {
    super(message);
    this.name = 'EnterpriseApiError';
  }
}

interface EnterpriseApiErrorBody {
  error?: {
    code?: string;
  };
}

export async function resolveEnterpriseApiError(
  response: Response,
  fallbackMessage: string,
): Promise<EnterpriseApiError> {
  try {
    const body = await response.json() as EnterpriseApiErrorBody;
    return createEnterpriseApiError({
      status: response.status,
      code: body.error?.code,
      fallbackMessage,
    });
  } catch {
    return createEnterpriseApiError({ status: response.status, fallbackMessage });
  }
}

export function createEnterpriseApiError(input: {
  status?: number;
  code?: string;
  fallbackMessage: string;
}): EnterpriseApiError {
  const code = input.code?.trim();

  if (input.status === 401) {
    return new EnterpriseApiError('login', '登录状态已失效，请重新登录后继续操作。', input.status, code);
  }

  if (
    input.status === 403
    || code?.includes('FORBIDDEN')
    || code?.includes('PERMISSION')
    || code?.includes('SCOPE')
  ) {
    return new EnterpriseApiError('permission', ENTERPRISE_PERMISSION_DENIED_MESSAGE, input.status, code);
  }

  if (code?.startsWith('AUTH_')) {
    return new EnterpriseApiError('login', '登录状态已失效，请重新登录后继续操作。', input.status, code);
  }

  return new EnterpriseApiError('unavailable', ENTERPRISE_NETWORK_BUSY_MESSAGE, input.status, code);
}

export function isEnterpriseNetworkUnavailableError(error: unknown): error is EnterpriseApiError {
  return error instanceof EnterpriseApiError && error.kind === 'unavailable';
}

export function getEnterpriseListRequestErrorToast(error: unknown): string | undefined {
  if (error instanceof EnterpriseApiError && error.kind === 'permission') {
    return ENTERPRISE_PERMISSION_DENIED_MESSAGE;
  }

  return undefined;
}

export function isEnterpriseNetworkBusyMessage(message: string | undefined): boolean {
  return message === ENTERPRISE_NETWORK_BUSY_MESSAGE;
}

export function toEnterpriseApiErrorMessage(error: unknown, fallbackMessage: string): string {
  if (error instanceof EnterpriseApiError) {
    return error.message;
  }

  return fallbackMessage;
}
