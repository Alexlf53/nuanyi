import type { DeliveryActionState } from './applications/delivery-contract';
import type { EnterpriseJobAction, EnterpriseJobRecord } from './jobs/job-contract';
import type { InterviewActionDescriptor } from './interviews/interview-contract';

export interface EnterpriseActionPermissionDecision {
  auditEvidenceSummary?: string;
  disabledReason?: string;
  enabled: boolean;
  refreshNeeded?: boolean;
  safeMessage?: string;
}

interface EnterpriseActionPermissionReadinessInput {
  actionScope?: unknown;
  auditEvidence?: unknown;
  dataScope?: unknown;
  permissions?: readonly unknown[];
}

export function resolveEnterpriseJobActionPermission(input: {
  action: EnterpriseJobAction;
  disabledReason?: string;
  job: Pick<EnterpriseJobRecord, 'availableActions'>;
} & EnterpriseActionPermissionReadinessInput): EnterpriseActionPermissionDecision {
  return {
    disabledReason: input.disabledReason,
    enabled: input.job.availableActions.includes(input.action),
  };
}

export function resolveEnterpriseApplicationActionPermission(
  actionState: DeliveryActionState & EnterpriseActionPermissionReadinessInput,
): EnterpriseActionPermissionDecision {
  return {
    disabledReason: actionState.reason,
    enabled: actionState.enabled,
  };
}

export function resolveEnterpriseInterviewActionPermission(
  action: Pick<InterviewActionDescriptor, 'disabled' | 'disabledReason'> & EnterpriseActionPermissionReadinessInput,
): EnterpriseActionPermissionDecision {
  return {
    disabledReason: action.disabledReason,
    enabled: !action.disabled,
  };
}

export function resolveEnterpriseSettingsActionPermission(input?: {
  disabledReason?: string;
} & EnterpriseActionPermissionReadinessInput): EnterpriseActionPermissionDecision {
  return {
    disabledReason: input?.disabledReason,
    enabled: true,
  };
}
