import type { DeliveryActionState } from './applications/delivery-contract';
import type { EnterpriseJobAction, EnterpriseJobRecord } from './jobs/job-contract';
import type { InterviewActionDescriptor } from './interviews/interview-contract';

export interface EnterpriseActionPermissionDecision {
  disabledReason?: string;
  enabled: boolean;
}

export type EnterpriseSettingsActionKey =
  | 'account_edit'
  | 'account_reset_password'
  | 'account_disable'
  | 'role_edit'
  | 'role_assign_permission'
  | 'role_disable';

export function resolveEnterpriseJobActionPermission(input: {
  action: EnterpriseJobAction;
  disabledReason?: string;
  job: Pick<EnterpriseJobRecord, 'availableActions'>;
}): EnterpriseActionPermissionDecision {
  return {
    disabledReason: input.disabledReason,
    enabled: input.job.availableActions.includes(input.action),
  };
}

export function resolveEnterpriseApplicationActionPermission(
  actionState: DeliveryActionState,
): EnterpriseActionPermissionDecision {
  return {
    disabledReason: actionState.reason,
    enabled: actionState.enabled,
  };
}

export function resolveEnterpriseInterviewActionPermission(
  action: Pick<InterviewActionDescriptor, 'disabled' | 'disabledReason'>,
): EnterpriseActionPermissionDecision {
  return {
    disabledReason: action.disabledReason,
    enabled: !action.disabled,
  };
}

export function resolveEnterpriseSettingsActionPermission(input: {
  action: EnterpriseSettingsActionKey;
  disabledReason?: string;
}): EnterpriseActionPermissionDecision {
  void input.action;

  return {
    disabledReason: input?.disabledReason,
    enabled: true,
  };
}
