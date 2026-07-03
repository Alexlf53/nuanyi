import { ForbiddenException, HttpException, UnauthorizedException } from '@nestjs/common';
import { ApiErrorResponseDto } from '../../../common/dto/api-response.dto';

export type AuthErrorHttpStatus = 401 | 403;

export interface AuthErrorShape {
  status: AuthErrorHttpStatus;
  body: ApiErrorResponseDto;
}

export function createAuthErrorShape(
  status: AuthErrorHttpStatus,
  code: string,
  message: string,
): AuthErrorShape {
  return {
    status,
    body: {
      success: false,
      error: {
        code,
        message,
      },
    },
  };
}

export function createAuthHttpException(status: AuthErrorHttpStatus, code: string, message: string): HttpException {
  const shape = createAuthErrorShape(status, code, message);

  return status === 401 ? new UnauthorizedException(shape.body) : new ForbiddenException(shape.body);
}
