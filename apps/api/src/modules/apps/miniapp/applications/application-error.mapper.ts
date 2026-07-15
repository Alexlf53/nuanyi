import { HttpException } from '@nestjs/common';
import { MiniappApplicationDomainError, MiniappApplicationErrorCode } from '../../../domain/applications/resume-lead.errors';
import { createDataScopeDeniedException } from '../../../foundation/auth/data-scope-policy';
import { createMiniappApplicationHttpException } from './application-error-response';

export function mapMiniappApplicationError(error: unknown): never {
  if (error instanceof HttpException) {
    throw error;
  }

  if (error instanceof MiniappApplicationDomainError) {
    switch (error.code) {
      case MiniappApplicationErrorCode.ScopeRequired:
        throw createMiniappApplicationHttpException(400, error.code, '请先登录后再投递');
      case MiniappApplicationErrorCode.ScopeDenied:
        throw createDataScopeDeniedException();
      case MiniappApplicationErrorCode.ApplicationNotFound:
        throw createMiniappApplicationHttpException(404, error.code, '投递不存在');
      case MiniappApplicationErrorCode.JobNotFound:
        throw createMiniappApplicationHttpException(404, error.code, '职位不存在');
      case MiniappApplicationErrorCode.JobNotPublished:
        throw createMiniappApplicationHttpException(409, error.code, '职位尚未开放投递');
      case MiniappApplicationErrorCode.RealnameRequired:
        throw createMiniappApplicationHttpException(400, error.code, '请先完成实名认证后再投递');
      case MiniappApplicationErrorCode.DisabilityCertificationRequired:
        throw createMiniappApplicationHttpException(400, error.code, '请先完成残疾人认证后再投递');
      case MiniappApplicationErrorCode.ResumeIncomplete:
        throw createMiniappApplicationHttpException(400, error.code, '请先完善简历后再投递');
      case MiniappApplicationErrorCode.DuplicateApplication:
        throw createMiniappApplicationHttpException(409, error.code, '请勿重复投递同一职位');
    }
  }

  throw error;
}
