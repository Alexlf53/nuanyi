import { Inject, Injectable } from '@nestjs/common';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { createAuthHttpException } from './auth-error-response';
import { assertPlatformReviewerScope } from './data-scope-policy';
import { RequestActor, RequestContext } from './request-context';
import { FailClosedSessionAdapter, SESSION_ADAPTER, SessionAdapterPort, SessionHeaderInput } from './session-adapter';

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
    private readonly sessionAdapter: SessionAdapterPort = new FailClosedSessionAdapter(),
  ) {}

  resolve(headers: SessionHeaderInput): AdminSessionScope {
    const session = this.sessionAdapter.resolveAdmin(headers);

    if (!session) {
      throw createAuthHttpException(401, 'AUTH_ADMIN_SESSION_REQUIRED', '平台登录状态必填');
    }

    return session;
  }

  fromRequestContext(requestContext: RequestContext): AdminSessionScope {
    if (requestContext.source !== 'admin' || !requestContext.actor.accountId) {
      throw createAuthHttpException(401, 'AUTH_ADMIN_SESSION_REQUIRED', '平台登录状态必填');
    }

    return {
      accountId: requestContext.actor.accountId,
      actor: requestContext.actor,
      requestContext,
      roles: requestContext.roles as PlatformRoleCode[],
      permissions: requestContext.permissions as PlatformPermissionCode[],
    };
  }

  assertPermission(session: AdminSessionScope, permission: PlatformPermissionCode): void {
    if (!session.permissions.includes(permission)) {
      throw createAuthHttpException(403, 'AUTH_PERMISSION_DENIED', '没有操作权限');
    }
  }

  assertReviewerScope(session: AdminSessionScope, requestedReviewerId?: string): void {
    assertPlatformReviewerScope(session, requestedReviewerId);
  }
}
