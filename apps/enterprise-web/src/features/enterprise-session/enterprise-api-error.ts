export type EnterpriseApiErrorKind = 'login' | 'permission' | 'unavailable';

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
    return new EnterpriseApiError('permission', '当前账号暂无此操作权限，请返回工作台或联系管理员。', input.status, code);
  }

  if (code?.startsWith('AUTH_')) {
    return new EnterpriseApiError('login', '登录状态已失效，请重新登录后继续操作。', input.status, code);
  }

  return new EnterpriseApiError('unavailable', input.fallbackMessage, input.status, code);
}

export function toEnterpriseApiErrorMessage(error: unknown, fallbackMessage: string): string {
  if (error instanceof EnterpriseApiError) {
    return error.message;
  }

  return fallbackMessage;
}
