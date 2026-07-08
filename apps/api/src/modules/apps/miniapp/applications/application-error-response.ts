import { BadRequestException, ConflictException, NotFoundException, type HttpException } from '@nestjs/common';
import { ApiErrorResponseDto } from '../../../../common/dto/api-response.dto';

type MiniappApplicationErrorHttpStatus = 400 | 404 | 409;

function createMiniappApplicationErrorShape(
  status: MiniappApplicationErrorHttpStatus,
  code: string,
  message: string,
): ApiErrorResponseDto {
  return {
    success: false,
    error: {
      code,
      message,
    },
  };
}

export function createMiniappApplicationHttpException(
  status: MiniappApplicationErrorHttpStatus,
  code: string,
  message: string,
): HttpException {
  const shape = createMiniappApplicationErrorShape(status, code, message);

  if (status === 400) {
    return new BadRequestException(shape);
  }
  if (status === 404) {
    return new NotFoundException(shape);
  }

  return new ConflictException(shape);
}
