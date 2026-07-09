import type {
  InterviewActionRequestDto,
  InterviewActionResultDto,
  ReinviteEnterpriseApplicationInterviewResultDto,
} from '@nuanyi/shared-kernel';

import type {
  EnterpriseInterviewSessionContext,
  ExecutableInterviewActionKey,
  InterviewActionFeedback,
  InterviewRecord,
  InterviewResultFormValues,
} from './interview-contract';
import { executeMockInterviewAction, waitForMockLatency } from './interview-mock';
import { getInterviewActionDescriptors } from './interview-policy';
import {
  ensureEnterpriseInterviewSessionContext,
  getInterviewReadSource,
  requestEnterpriseInterviewApi,
} from './interview-api-client';

const interviewActionEndpointMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: 'cancel',
  mark_pending_interview: 'mark-pending-interview',
  mark_completed: 'complete',
  mark_passed: 'mark-passed',
  mark_not_passed: 'mark-not-passed',
  reinvite: 'reinvite',
};

const interviewActionPrepareOnlyMessageMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: '取消邀约功能准备中，请稍后再试',
  mark_pending_interview: '转待面试功能准备中，请稍后再试',
  mark_completed: '兼容结果入口准备中，请稍后再试',
  mark_passed: '面试通过功能准备中，请稍后再试',
  mark_not_passed: '暂未通过功能准备中，请稍后再试',
  reinvite: '再次邀约功能准备中，请稍后再试',
};

const interviewActionRuntimeUnavailableMessageMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: '取消邀约暂未接入，请稍后再试',
  mark_pending_interview: '转待面试暂未接入，请稍后再试',
  mark_completed: '兼容结果入口暂未接入，请稍后再试',
  mark_passed: '面试通过暂未接入，请稍后再试',
  mark_not_passed: '暂未通过暂未接入，请稍后再试',
  reinvite: '再次邀约暂未接入，请稍后再试',
};

const interviewActionSuccessMessageMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: '已取消邀约',
  mark_pending_interview: '已转为待面试',
  mark_completed: '已通过兼容结果入口完成记录',
  mark_passed: '已记录为面试通过',
  mark_not_passed: '已记录为暂未通过',
  reinvite: '已再次发起面试邀约',
};

const interviewActionRefreshWarningMessageMap: Record<ExecutableInterviewActionKey, string> = {
  cancel_invitation: '已取消邀约，但列表刷新失败，请稍后重试',
  mark_pending_interview: '已转为待面试，但列表刷新失败，请稍后重试',
  mark_completed: '已通过兼容结果入口完成记录，但列表刷新失败，请稍后重试',
  mark_passed: '已记录为面试通过，但列表刷新失败，请稍后重试',
  mark_not_passed: '已记录为暂未通过，但列表刷新失败，请稍后重试',
  reinvite: '已再次发起面试邀约，但列表刷新失败，请稍后重试',
};

export const interviewActionEnabledEnvKey = 'NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED';

export const interviewActionReadinessCopy = {
  pending: '当前状态暂不可执行该操作',
  waiting: '等待求职者确认',
} as const;

export function getInterviewActionRequestPath(
  interviewId: string,
  actionKey: ExecutableInterviewActionKey,
): string {
  return `/enterprise/interviews/${interviewId}/actions/${interviewActionEndpointMap[actionKey]}`;
}

export function getInterviewActionSuccessMessage(actionKey: ExecutableInterviewActionKey) {
  return interviewActionSuccessMessageMap[actionKey];
}

export function getInterviewActionRefreshWarningMessage(actionKey: ExecutableInterviewActionKey) {
  return interviewActionRefreshWarningMessageMap[actionKey];
}

export function buildInterviewActionRequest(
  interviewId: string,
  actionKey: ExecutableInterviewActionKey,
  formValues?: InterviewResultFormValues,
): {
  path: string;
  method: 'POST';
  body: InterviewActionRequestDto;
} {
  return {
    path: getInterviewActionRequestPath(interviewId, actionKey),
    method: 'POST',
    body: buildInterviewActionRequestBody(actionKey, formValues),
  };
}

export function getInterviewActionExecutionReadiness(): {
  apiMode: boolean;
  actionApiEnabled: boolean;
  canExecute: boolean;
  envKey: string;
} {
  const apiMode = getInterviewReadSource() === 'api';
  const actionApiEnabled = process.env.NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED === 'true';

  return {
    apiMode,
    actionApiEnabled,
    canExecute: apiMode && actionApiEnabled,
    envKey: interviewActionEnabledEnvKey,
  };
}

export async function executeEnterpriseInterviewAction(
  interview: Pick<InterviewRecord, 'interviewId' | 'status'>,
  actionKey: ExecutableInterviewActionKey,
  sessionContext?: EnterpriseInterviewSessionContext,
  formValues?: InterviewResultFormValues,
): Promise<InterviewActionFeedback> {
  const actionDescriptor = getInterviewActionDescriptors(interview.status).find((item) => item.key === actionKey);
  if (!actionDescriptor) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: '当前状态暂不可执行该操作',
    };
  }

  if (actionDescriptor.disabled) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: actionDescriptor.disabledReason || '当前状态暂不可执行该操作',
    };
  }

  if (getInterviewReadSource() !== 'api') {
    if (actionKey === 'mark_completed' || actionKey === 'mark_passed' || actionKey === 'mark_not_passed') {
      const nextInterview = await executeMockInterviewAction(interview.interviewId, actionKey, formValues);
      return {
        actionKey,
        ok: true,
        actionExecuted: true,
        message: interviewActionSuccessMessageMap[actionKey],
        nextInterviewId: nextInterview.interviewId,
        interviewStatus: nextInterview.status,
      };
    }

    await waitForMockLatency();
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: interviewActionPrepareOnlyMessageMap[actionKey],
    };
  }

  if (process.env.NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED !== 'true') {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: interviewActionRuntimeUnavailableMessageMap[actionKey],
    };
  }

  try {
    ensureEnterpriseInterviewSessionContext(sessionContext);
    const request = buildInterviewActionRequest(interview.interviewId, actionKey, formValues);
    const result = actionKey === 'reinvite'
      ? await requestEnterpriseInterviewApi<ReinviteEnterpriseApplicationInterviewResultDto>(request.path, {
        method: request.method,
        body: JSON.stringify(request.body),
        cache: 'no-store',
        sessionContext,
      })
      : await requestEnterpriseInterviewApi<InterviewActionResultDto>(request.path, {
        method: request.method,
        body: JSON.stringify(request.body),
        cache: 'no-store',
        sessionContext,
      });

    const nextInterview = resolveInterviewActionResult(result);

    return {
      actionKey,
      ok: true,
      actionExecuted: true,
      message: interviewActionSuccessMessageMap[actionKey],
      nextInterviewId: nextInterview.interviewId,
      interviewStatus: nextInterview.status,
    };
  } catch (error) {
    return {
      actionKey,
      ok: false,
      actionExecuted: false,
      message: error instanceof Error ? toReadableEnterpriseInterviewActionError(error.message) : '操作失败',
    };
  }
}

export function toReadableEnterpriseInterviewActionError(message: string): string {
  const normalizedMessage = message.toLowerCase();
  if (
    normalizedMessage.includes('internal server error')
    || normalizedMessage.includes('failed to fetch')
    || message.includes('500')
  ) {
    return '系统错误';
  }

  if (message.includes('scope') || message.includes('登录态')) {
    return '请重新登录';
  }

  if (message.includes('not found') || message.includes('404')) {
    return '面试不存在';
  }

  if (message.includes('transition is not available') || message.includes('reinvite is not available')) {
    return '当前状态暂不可执行该操作';
  }

  if (message.includes('Invalid interview status')) {
    return '面试状态异常，请刷新后重试';
  }

  return '操作失败';
}

function resolveInterviewActionResult(
  result: InterviewActionResultDto | ReinviteEnterpriseApplicationInterviewResultDto,
) {
  return 'previousInterview' in result ? result.interview : result.interview;
}

function buildInterviewActionRequestBody(
  actionKey: ExecutableInterviewActionKey,
  formValues?: InterviewResultFormValues,
): InterviewActionRequestDto {
  if (actionKey === 'mark_passed' || actionKey === 'mark_not_passed' || actionKey === 'mark_completed') {
    return {
      remark: formValues?.remark?.trim() || undefined,
    };
  }

  return {};
}
