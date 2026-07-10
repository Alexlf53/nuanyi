import type {
  EnterpriseApplicationActionResultDto,
  InviteEnterpriseApplicationInterviewRequestDto,
} from '@nuanyi/shared-kernel';

import type {
  DeliveryActionFeedback,
  DeliveryInterviewInviteFormValues,
  DeliveryActionType,
  DeliveryRecord,
  EnterpriseDeliverySessionContext,
} from './delivery-contract';
import { inviteMockDeliveryToInterview, waitForMockLatency } from './delivery-mock';
import { fromEnterpriseApplicationActionResultDto } from './delivery-mapper';
import { getDeliveryActionAvailability } from './delivery-policy';
import {
  ensureEnterpriseDeliverySessionContext,
  getDeliveryApiSource,
  requestEnterpriseDeliveryApi,
  toReadableEnterpriseDeliveryApiError,
} from './delivery-api-client';

type MarkEnterpriseDeliveryActionRequest =
  | { remark?: string }
  | { reason?: string; remark?: string }
  | InviteEnterpriseApplicationInterviewRequestDto;

const deliveryActionEndpointMap: Record<DeliveryActionType, string> = {
  mark_viewed: 'mark-viewed',
  mark_suitable: 'mark-suitable',
  mark_not_suitable: 'mark-not-suitable',
  cancel: 'cancel',
  invite_interview: 'invite-interview',
};

const deliveryActionPrepareOnlyMessageMap: Record<DeliveryActionType, string> = {
  mark_viewed: '当前暂不能标记为已查看，请稍后再试。',
  mark_suitable: '当前暂不能标记为合适，请稍后再试。',
  mark_not_suitable: '当前暂不能标记为不合适，请稍后再试。',
  cancel: '当前暂不能取消该投递，请稍后再试。',
  invite_interview: '当前暂不能发起面试邀约，请稍后再试。',
};

const deliveryActionRuntimeUnavailableMessageMap: Record<DeliveryActionType, string> = {
  mark_viewed: '当前暂不能标记为已查看，请稍后再试。',
  mark_suitable: '当前暂不能标记为合适，请稍后再试。',
  mark_not_suitable: '当前暂不能标记为不合适，请稍后再试。',
  cancel: '当前暂不能取消该投递，请稍后再试。',
  invite_interview: '当前暂不能发起面试邀约，请稍后再试。',
};

const deliveryActionSuccessMessageMap: Record<DeliveryActionType, string> = {
  mark_viewed: '已标记为企业已查看。',
  mark_suitable: '已标记为合适，请继续跟进后续安排。',
  mark_not_suitable: '已标记为暂不合适。',
  cancel: '已取消该投递。',
  invite_interview: '已发起面试邀约，请到面试模块继续跟进。',
};

const deliveryActionRefreshWarningMessageMap: Record<DeliveryActionType, string> = {
  mark_viewed: '已标记为企业已查看，但列表刷新失败，请稍后重试',
  mark_suitable: '已标记为合适，但列表刷新失败，请稍后重试',
  mark_not_suitable: '已标记为暂不合适，但列表刷新失败，请稍后重试',
  cancel: '已取消该投递，但列表刷新失败，请稍后重试',
  invite_interview: '已发起面试邀约，但列表刷新失败，请稍后重试',
};

export const deliveryActionEnabledEnvKey = 'NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED';

export const deliveryActionReadinessCopy = {
  cancel: '当前暂不能取消该投递',
  invite: '当前暂不能发起面试邀约',
  markNotSuitable: '当前暂不能处理该状态',
  markSuitable: '当前暂不能处理该状态',
  markViewed: '当前暂不能标记为已查看',
} as const;

export function getDeliveryActionRequestPath(deliveryId: string, actionType: DeliveryActionType): string {
  return `/enterprise/applications/${deliveryId}/actions/${deliveryActionEndpointMap[actionType]}`;
}

export function getDeliveryActionSuccessMessage(actionType: DeliveryActionType) {
  return deliveryActionSuccessMessageMap[actionType];
}

export function getDeliveryActionRefreshWarningMessage(actionType: DeliveryActionType) {
  return deliveryActionRefreshWarningMessageMap[actionType];
}

export function buildDeliveryActionRequest(
  deliveryId: string,
  actionType: DeliveryActionType,
): {
  path: string;
  method: 'POST';
  body: MarkEnterpriseDeliveryActionRequest;
} {
  return {
    path: getDeliveryActionRequestPath(deliveryId, actionType),
    method: 'POST',
    body: buildDeliveryActionRequestBody(actionType),
  };
}

export function getDeliveryActionExecutionReadiness(): {
  apiMode: boolean;
  actionApiEnabled: boolean;
  canExecute: boolean;
  envKey: string;
} {
  const apiMode = getDeliveryApiSource() === 'api';
  const actionApiEnabled = process.env.NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED === 'true';

  return {
    apiMode,
    actionApiEnabled,
    canExecute: apiMode && actionApiEnabled,
    envKey: deliveryActionEnabledEnvKey,
  };
}

export async function prepareEnterpriseDeliveryAction(
  delivery: Pick<DeliveryRecord, 'deliveryId' | 'status' | 'availableActions'>,
  actionType: DeliveryActionType,
  sessionContext?: EnterpriseDeliverySessionContext,
  formValues?: DeliveryInterviewInviteFormValues,
): Promise<DeliveryActionFeedback> {
  const actionState = delivery.availableActions?.[actionType] ?? getDeliveryActionAvailability(delivery.status)[actionType];
  if (!actionState.enabled) {
    return {
      actionType,
      ok: false,
      message: actionState.reason ?? '当前状态暂不可执行该操作',
      actionExecuted: false,
    };
  }

  if (getDeliveryApiSource() !== 'api') {
    await waitForMockLatency();
    return buildMockDeliveryActionFeedback(delivery, actionType, formValues);
  }

  if (process.env.NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED !== 'true') {
    return {
      actionType,
      ok: false,
      actionExecuted: false,
      message: deliveryActionRuntimeUnavailableMessageMap[actionType],
    };
  }

  try {
    ensureEnterpriseDeliverySessionContext(sessionContext);
    const request = buildDeliveryActionRequest(delivery.deliveryId, actionType);
    if (actionType === 'invite_interview') {
      request.body = buildInviteInterviewRequestBody(formValues);
    }
    const result = await requestEnterpriseDeliveryApi<EnterpriseApplicationActionResultDto>(request.path, {
      method: request.method,
      body: JSON.stringify(request.body),
      cache: 'no-store',
      sessionContext,
    });
    return {
      actionType,
      ok: true,
      actionExecuted: true,
      message: deliveryActionSuccessMessageMap[actionType],
      detail: fromEnterpriseApplicationActionResultDto(result),
    };
  } catch (error) {
    return {
      actionType,
      ok: false,
      actionExecuted: false,
      message: error instanceof Error ? toReadableEnterpriseDeliveryApiError(error.message) : '操作失败，请稍后重试。',
    };
  }
}

function buildDeliveryActionRequestBody(actionType: DeliveryActionType): MarkEnterpriseDeliveryActionRequest {
  switch (actionType) {
    case 'mark_suitable':
      return {};
    case 'mark_not_suitable':
      return {};
    case 'mark_viewed':
      return {};
    case 'cancel':
      return {};
    case 'invite_interview':
      return {};
    default:
      return {};
  }
}

function buildInviteInterviewRequestBody(
  formValues: DeliveryInterviewInviteFormValues | undefined,
): InviteEnterpriseApplicationInterviewRequestDto {
  if (!formValues) {
    throw new Error('请先填写面试时间、面试方式和地点或链接');
  }

  return {
    interviewTime: formValues.interviewTime,
    interviewMethod: formValues.interviewMethod,
    interviewAddress: formValues.interviewAddress,
    contactName: formValues.contactName?.trim() || undefined,
    contactMobile: formValues.contactMobile?.trim() || undefined,
    remark: formValues.remark?.trim() || undefined,
  };
}

function buildMockDeliveryActionFeedback(
  delivery: Pick<DeliveryRecord, 'deliveryId' | 'status' | 'availableActions'>,
  actionType: DeliveryActionType,
  formValues: DeliveryInterviewInviteFormValues | undefined,
): Promise<DeliveryActionFeedback> {
  if (actionType !== 'invite_interview') {
    return Promise.resolve({
      actionType,
      ok: false,
      actionExecuted: false,
      message: deliveryActionPrepareOnlyMessageMap[actionType],
    });
  }

  const inviteRequest = buildInviteInterviewRequestBody(formValues);
  return inviteMockDeliveryToInterview(delivery.deliveryId, {
    interviewTime: inviteRequest.interviewTime ?? '',
    interviewMethod: (inviteRequest.interviewMethod as DeliveryInterviewInviteFormValues['interviewMethod']) ?? 'online',
    interviewAddress: inviteRequest.interviewAddress ?? '',
    remark: inviteRequest.remark,
  })
    .then((detail) => ({
      actionType,
      ok: true,
      actionExecuted: true,
      message: deliveryActionSuccessMessageMap[actionType],
      detail,
    }));
}
