import { BadRequestException, NotFoundException } from '@nestjs/common';
import { createAuthHttpException } from '../../../foundation/auth/auth-error-response';

export function createCompanyAlbumForbiddenError() {
  return createAuthHttpException(403, 'COMPANY_ALBUM_FORBIDDEN', '无权操作该企业相册图片');
}

export function createCompanyAlbumNotFoundError() {
  return new NotFoundException({
    success: false,
    error: { code: 'COMPANY_ALBUM_NOT_FOUND', message: '企业相册图片不存在' },
  });
}

export function createCompanyAlbumInvalidRequestError(message: string) {
  return new BadRequestException({
    success: false,
    error: { code: 'COMPANY_ALBUM_INVALID_REQUEST', message },
  });
}
