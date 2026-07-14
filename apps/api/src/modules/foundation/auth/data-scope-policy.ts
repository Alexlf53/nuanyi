import { NotFoundException } from '@nestjs/common';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AdminSessionScope } from './admin-session.service';
import { createAuthHttpException } from './auth-error-response';

export interface PlatformLeadScopeResource {
  assignedStaffId?: string;
}

export function createDataScopeDeniedException() {
  return createAuthHttpException(403, 'AUTH_DATA_SCOPE_DENIED', '无权操作当前数据');
}

export function assertPlatformLeadWriteScope(
  session: AdminSessionScope,
  resource: PlatformLeadScopeResource,
): void {
  if (!session.roles.includes(PlatformRoleCode.ServiceStaff)) {
    return;
  }

  if (resource.assignedStaffId === session.accountId) {
    return;
  }

  throw createDataScopeDeniedException();
}

export function assertPlatformLeadReadScope(
  session: AdminSessionScope,
  resource: PlatformLeadScopeResource,
): void {
  if (!session.roles.includes(PlatformRoleCode.ServiceStaff)) {
    return;
  }

  if (resource.assignedStaffId === session.accountId) {
    return;
  }

  throw createDataScopeDeniedException();
}

export function assertEnterpriseCompanyScope(
  session: { companyId: string },
  resource: { companyId: string },
): void {
  if (resource.companyId === session.companyId) {
    return;
  }

  throw createDataScopeDeniedException();
}

export function assertPlatformReviewerScope(
  session: { accountId: string },
  requestedReviewerId?: string,
): void {
  if (!requestedReviewerId?.trim() || requestedReviewerId.trim() === session.accountId) {
    return;
  }

  throw createAuthHttpException(403, 'AUTH_REVIEWER_SCOPE_MISMATCH', '审核人只能使用当前平台账号');
}

export function assertMiniappSelfScope(
  session: { userId: string },
  resource: { userId: string },
  notFoundMessage = 'Application not found',
): void {
  if (resource.userId === session.userId) {
    return;
  }

  throw new NotFoundException(notFoundMessage);
}
