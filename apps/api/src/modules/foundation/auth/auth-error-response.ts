import {
  BadRequestException,
  ForbiddenException,
  HttpException,
  ServiceUnavailableException,
  UnauthorizedException,
} from '@nestjs/common';
import { ApiErrorResponseDto } from '../../../common/dto/api-response.dto';

export type AuthErrorHttpStatus = 400 | 401 | 403 | 503;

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

  if (status === 400) {
    return new BadRequestException(shape.body);
  }
  if (status === 401) {
    return new UnauthorizedException(shape.body);
  }
  if (status === 403) {
    return new ForbiddenException(shape.body);
  }

  return new ServiceUnavailableException(shape.body);
}
