import { HttpException } from '@nestjs/common';
import { createAdminInterviewHttpException } from './interview-error-response';

export function mapAdminInterviewError(error: unknown): never {
  if (error instanceof HttpException) {
    throw error;
  }

  const message = error instanceof Error ? error.message : '面试操作失败';

  if (message === 'Interview not found' || message === 'Application not found') {
    throw createAdminInterviewHttpException(404, 'ADMIN_INTERVIEW_NOT_FOUND', '面试不存在');
  }
  if (message === 'Follow-up note is required') {
    throw createAdminInterviewHttpException(400, 'ADMIN_INTERVIEW_FOLLOW_NOTE_REQUIRED', '请先填写跟进备注');
  }
  if (message === '仅待面试状态可记录结果') {
    throw createAdminInterviewHttpException(400, 'ADMIN_INTERVIEW_RESULT_STATUS_INVALID', '仅待面试状态可记录结果');
  }
  if (message === '仅支持记录通过或未通过') {
    throw createAdminInterviewHttpException(400, 'ADMIN_INTERVIEW_RESULT_ACTION_INVALID', '仅支持记录通过或未通过');
  }
  if (message === '平台不可变更到目标面试状态') {
    throw createAdminInterviewHttpException(400, 'ADMIN_INTERVIEW_SET_STATUS_INVALID', '平台不可变更到目标面试状态');
  }
  if (message === '平台改状态目标不能为空') {
    throw createAdminInterviewHttpException(400, 'ADMIN_INTERVIEW_SET_STATUS_REQUIRED', '平台改状态目标不能为空');
  }
  if (message === 'Interview override reason is required') {
    throw createAdminInterviewHttpException(400, 'ADMIN_INTERVIEW_OVERRIDE_REASON_REQUIRED', '请先填写代录原因');
  }
  if (message === 'Admin scope is required') {
    throw createAdminInterviewHttpException(400, 'ADMIN_INTERVIEW_SCOPE_REQUIRED', '平台登录状态必填');
  }

  throw createAdminInterviewHttpException(400, 'ADMIN_INTERVIEW_BAD_REQUEST', '面试操作失败');
}
