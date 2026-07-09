import { BadRequestException, NotFoundException, type HttpException } from '@nestjs/common';
import { ApiErrorResponseDto } from '../../../../common/dto/api-response.dto';

function createAdminInterviewErrorShape(code: string, message: string): ApiErrorResponseDto {
  return {
    success: false,
    error: {
      code,
      message,
    },
  };
}

export function createAdminInterviewHttpException(
  status: 400 | 404,
  code: string,
  message: string,
): HttpException {
  const shape = createAdminInterviewErrorShape(code, message);
  return status === 404 ? new NotFoundException(shape) : new BadRequestException(shape);
}
