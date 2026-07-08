import { HttpException } from '@nestjs/common';
import { createMiniappApplicationHttpException } from './application-error-response';

const miniappApplicationErrorMap = {
  'Candidate scope is required': { status: 400, code: 'MINIAPP_APPLICATION_SCOPE_REQUIRED', message: '请先登录后再投递' },
  'Job not found': { status: 404, code: 'MINIAPP_APPLICATION_JOB_NOT_FOUND', message: '职位不存在' },
  'Job is not published': { status: 409, code: 'MINIAPP_APPLICATION_JOB_NOT_PUBLISHED', message: '职位尚未开放投递' },
  'Resume is incomplete': { status: 400, code: 'MINIAPP_APPLICATION_RESUME_INCOMPLETE', message: '请先完善简历后再投递' },
  'Duplicate application': { status: 409, code: 'MINIAPP_APPLICATION_DUPLICATE', message: '请勿重复投递同一职位' },
} as const;

export function mapMiniappApplicationError(error: unknown): never {
  if (error instanceof HttpException) {
    throw error;
  }

  const message = error instanceof Error ? error.message : 'Miniapp application request failed';
  const mapped = miniappApplicationErrorMap[message as keyof typeof miniappApplicationErrorMap];

  if (mapped) {
    throw createMiniappApplicationHttpException(mapped.status, mapped.code, mapped.message);
  }

  throw error;
}
