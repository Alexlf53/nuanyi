import { Inject, Injectable } from '@nestjs/common';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { createAuthHttpException } from './auth-error-response';
import { RequestActor, RequestContext } from './request-context';
import { HeaderSessionAdapter, SESSION_ADAPTER, SessionAdapterPort, SessionHeaderInput } from './session-adapter';

export interface AdminSessionScope {
  accountId: string;
  actor: RequestActor;
  requestContext: RequestContext;
  roles: PlatformRoleCode[];
  permissions: PlatformPermissionCode[];
}

@Injectable()
export class AdminSessionService {
  constructor(
    @Inject(SESSION_ADAPTER)
    private readonly sessionAdapter: SessionAdapterPort = new HeaderSessionAdapter(),
  ) {}

  resolve(headers: SessionHeaderInput): AdminSessionScope {
    const session = this.sessionAdapter.resolveAdmin(headers);

    if (!session) {
      throw createAuthHttpException(401, 'AUTH_ADMIN_SESSION_REQUIRED', '平台登录状态必填');
    }

    return session;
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
