import { Injectable } from '@nestjs/common';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { createAuthHttpException } from './auth-error-response';
import { RequestActor, RequestContext, createRequestContext } from './request-context';

export interface AdminSessionScope {
  accountId: string;
  actor: RequestActor;
  requestContext: RequestContext;
  roles: PlatformRoleCode[];
  permissions: PlatformPermissionCode[];
}

@Injectable()
export class AdminSessionService {
  resolve(headers: { accountId?: string }): AdminSessionScope {
    const accountId = headers.accountId?.trim();

    if (!accountId) {
      throw createAuthHttpException(401, 'AUTH_ADMIN_SESSION_REQUIRED', '平台登录状态必填');
    }

    const actor: RequestActor = {
      actorId: accountId,
      actorType: 'platform_admin',
      accountId,
    };
    const roles = [PlatformRoleCode.Auditor];
    const permissions = [
      PlatformPermissionCode.AuditRead,
      PlatformPermissionCode.AuditReview,
    ];

    return {
      accountId,
      actor,
      roles,
      permissions,
      requestContext: createRequestContext({
        actor,
        source: 'admin',
        roles,
        permissions,
      }),
    };
  }

  assertPermission(session: AdminSessionScope, permission: PlatformPermissionCode): void {
    if (!session.permissions.includes(permission)) {
      throw createAuthHttpException(403, 'AUTH_PERMISSION_DENIED', '没有操作权限');
    }
  }

  assertReviewerScope(session: AdminSessionScope, requestedReviewerId?: string): void {
    if (requestedReviewerId?.trim() && requestedReviewerId.trim() !== session.accountId) {
      throw createAuthHttpException(403, 'AUTH_REVIEWER_SCOPE_MISMATCH', '审核人只能使用当前平台账号');
    }
  }
}
