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
import { fromEnterpriseApplicationActionResultDto } from './delivery-mapper';
import { getDeliveryActionAvailability } from './delivery-policy';
import {
  ensureEnterpriseDeliverySessionContext,
  requestEnterpriseDeliveryApi,
  toReadableEnterpriseDeliveryApiError,
} from './delivery-api-client';

type MarkEnterpriseDeliveryActionRequest =
  | { remark?: string }
  | { reason?: string; remark?: string }
  | InviteEnterpriseApplicationInterviewRequestDto;

const deliveryActionEndpointMap: Record<DeliveryActionType, string> = {
  mark_viewed: 'mark-viewed',
  mark_not_suitable: 'mark-not-suitable',
  cancel: 'cancel',
  invite_interview: 'invite-interview',
};

const deliveryActionSuccessMessageMap: Record<DeliveryActionType, string> = {
  mark_viewed: '已标记为企业已查看。',
  mark_not_suitable: '已标记为暂不合适。',
  cancel: '已取消该投递。',
  invite_interview: '已发起面试邀约，请到面试模块继续跟进。',
};

const deliveryActionRefreshWarningMessageMap: Record<DeliveryActionType, string> = {
  mark_viewed: '已标记为企业已查看，但列表刷新失败，请稍后重试',
  mark_not_suitable: '已标记为暂不合适，但列表刷新失败，请稍后重试',
  cancel: '已取消该投递，但列表刷新失败，请稍后重试',
  invite_interview: '已发起面试邀约，但列表刷新失败，请稍后重试',
};

export const deliveryActionReadinessCopy = {
  cancel: '当前暂不能取消该投递',
  invite: '当前暂不能发起面试邀约',
  markNotSuitable: '当前暂不能处理该状态',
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

export function buildInviteInterviewRequestBody(
  formValues: DeliveryInterviewInviteFormValues | undefined,
): InviteEnterpriseApplicationInterviewRequestDto {
  if (!formValues) {
    throw new Error('请先填写面试邀约信息');
  }

  const base = {
    interviewTime: formValues.interviewTime,
    interviewMethod: formValues.interviewMethod,
    contactName: formValues.contactName?.trim() || undefined,
    contactMobile: formValues.contactMobile?.trim() || undefined,
    remark: formValues.remark?.trim() || undefined,
  };

  switch (formValues.interviewMethod) {
    case 'online':
      return { ...base, interviewLink: formValues.interviewLink?.trim() };
    case 'onsite':
      return { ...base, interviewLocation: formValues.interviewLocation?.trim() };
    case 'phone':
      return base;
  }
}
