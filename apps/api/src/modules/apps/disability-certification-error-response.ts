import {
  BadRequestException,
  ConflictException,
  HttpException,
  NotFoundException,
} from '@nestjs/common';
import { ApiErrorResponseDto } from '../../common/dto/api-response.dto';

export type DisabilityCertificationErrorHttpStatus = 400 | 404 | 409;

export interface DisabilityCertificationErrorShape {
  status: DisabilityCertificationErrorHttpStatus;
  body: ApiErrorResponseDto;
}

export function createDisabilityCertificationErrorShape(
  status: DisabilityCertificationErrorHttpStatus,
  code: string,
  message: string,
): DisabilityCertificationErrorShape {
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

export function createDisabilityCertificationHttpException(
  status: DisabilityCertificationErrorHttpStatus,
  code: string,
  message: string,
): HttpException {
  const shape = createDisabilityCertificationErrorShape(status, code, message);

  if (status === 400) {
    return new BadRequestException(shape.body);
  }
  if (status === 404) {
    return new NotFoundException(shape.body);
  }

  return new ConflictException(shape.body);
}
