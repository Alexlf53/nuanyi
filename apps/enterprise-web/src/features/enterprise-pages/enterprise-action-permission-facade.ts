import type { DeliveryActionState } from './applications/delivery-contract';
import type { EnterpriseJobAction, EnterpriseJobRecord } from './jobs/job-contract';
import type { InterviewActionDescriptor } from './interviews/interview-contract';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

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
  job: Pick<EnterpriseJobRecord, 'auditStatus' | 'availableActions' | 'publishStatus'>;
} & EnterpriseActionPermissionReadinessInput): EnterpriseActionPermissionDecision {
  const enabled = input.job.availableActions.includes(input.action)
    && hasEnterpriseJobActionPermission(input.action, input.permissions)
    && !isEnterpriseJobActionHardDisabled(input);

  return {
    disabledReason: enabled ? undefined : input.disabledReason ?? resolveEnterpriseJobDisabledReason(input),
    enabled,
  };
}

function isEnterpriseJobActionHardDisabled(input: {
  action: EnterpriseJobAction;
  job: Pick<EnterpriseJobRecord, 'publishStatus'>;
}): boolean {
  return input.action === 'edit' && input.job.publishStatus === 'published';
}

function resolveEnterpriseJobDisabledReason(input: {
  action: EnterpriseJobAction;
  job: Pick<EnterpriseJobRecord, 'auditStatus' | 'publishStatus'>;
  permissions?: readonly unknown[];
}): string | undefined {
  if (!hasEnterpriseJobActionPermission(input.action, input.permissions)) {
    return '当前账号暂无此操作权限，请联系管理员。';
  }
  if (input.action === 'edit' && input.job.publishStatus === 'published') {
    return '需要先下架，才可编辑';
  }
  if (input.action === 'submit_for_review') {
    return '仅草稿或审核驳回职位可提审';
  }
  if (input.action === 'publish') {
    return '仅审核通过且待上架/已下架职位可上架';
  }
  if (input.action === 'unpublish') {
    return '仅已上架职位可下架';
  }
  if (input.action === 'delete') {
    return '待审核或已上架职位不可删除';
  }

  return undefined;
}

function hasEnterpriseJobActionPermission(
  action: EnterpriseJobAction,
  permissions: readonly unknown[] | undefined,
): boolean {
  if (!permissions) {
    return true;
  }

  const requiredPermission: Record<EnterpriseJobAction, EnterprisePermissionCode> = {
    view: EnterprisePermissionCode.JobView,
    edit: EnterprisePermissionCode.JobEdit,
    save_draft: EnterprisePermissionCode.JobCreate,
    submit_for_review: EnterprisePermissionCode.JobPublish,
    publish: EnterprisePermissionCode.JobPublish,
    unpublish: EnterprisePermissionCode.JobOffline,
    delete: EnterprisePermissionCode.JobEdit,
  };

  return permissions.includes(requiredPermission[action]);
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
  permissions?: readonly EnterprisePermissionCode[];
} & EnterpriseActionPermissionReadinessInput): EnterpriseActionPermissionDecision {
  const enabled = input?.permissions?.includes(EnterprisePermissionCode.RbacManage) ?? false;
  return {
    disabledReason: enabled ? undefined : input?.disabledReason ?? '当前账号暂无账号与角色管理权限',
    enabled,
  };
}
