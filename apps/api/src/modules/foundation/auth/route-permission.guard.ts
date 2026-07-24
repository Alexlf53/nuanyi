import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { AuthorizationPolicyService } from './authorization-policy';
import { createAuthHttpException } from './auth-error-response';
import {
  REQUIRE_ROUTE_PERMISSION_METADATA_KEY,
} from './route-permission.decorator';
import { RequestContext } from './request-context';
import { RbacP0RouteKey, getRoutePermissionMetadata } from './route-permission-registry';
import { FailClosedSessionAdapter, SESSION_ADAPTER, SessionAdapterPort } from './session-adapter';
import { Inject } from '@nestjs/common';
import { AUDIT_LOG_WRITER, AuditLogWriterPort, InProcessAuditLogWriter } from '../audit-log/audit-log-writer';

@Injectable()
export class RoutePermissionGuard implements CanActivate {
  constructor(
    @Inject(Reflector)
    private readonly reflector: Reflector,
    @Inject(AuthorizationPolicyService)
    private readonly authorizationPolicy: AuthorizationPolicyService,
    @Inject(SESSION_ADAPTER)
    private readonly sessionAdapter: SessionAdapterPort = new FailClosedSessionAdapter(),
    @Inject(AUDIT_LOG_WRITER)
    private readonly auditLogWriter: AuditLogWriterPort = new InProcessAuditLogWriter(),
  ) {}

  async canActivate(context: ExecutionContext): Promise<boolean> {
    const routeKey = this.reflector.getAllAndOverride<RbacP0RouteKey | undefined>(
      REQUIRE_ROUTE_PERMISSION_METADATA_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!routeKey) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{
      requestContext?: RequestContext;
      headers?: Record<string, string | string[] | undefined>;
    }>();
    if (!request.requestContext) {
      const metadata = getRoutePermissionMetadata(routeKey);
      const session = await this.resolveSession(metadata.surface, request.headers ?? {});

      if (!session) {
        if (metadata.dataScope === 'public' && metadata.permissions.length === 0) {
          return true;
        }

        if (hasBearerCredential(request.headers?.authorization)) {
          try {
            await this.auditLogWriter.write({
              category: 'authSessionActions', actorKind: 'system', resourceKind: 'session', action: 'invalidate', outcome: 'rejected',
              module: '认证会话', actionLabel: '拒绝无效会话', targetObject: metadata.surface, result: '会话无效',
            });
          } catch {
            // Audit evidence must never weaken the authentication fail-closed boundary.
          }
        }
        throw createAuthHttpException(401, 'AUTH_SESSION_INVALID', '登录状态已失效');
      }

      request.requestContext = session.requestContext;
    }

    this.authorizationPolicy.assertRoutePermission(request.requestContext, routeKey);

    return true;
  }

  private async resolveSession(
    surface: 'admin' | 'enterprise' | 'miniapp',
    headers: Record<string, string | string[] | undefined>,
  ) {
    const readHeader = (name: string) => {
      const value = headers[name];
      return Array.isArray(value) ? value[0] : value;
    };
    const authorization = readHeader('authorization');
    const cookie = readHeader('cookie');
    if (!authorization && !cookie) {
      return null;
    }
    const input = {
      authorization,
      cookie,
    };

    if (surface === 'admin') {
      return this.sessionAdapter.resolveAdminAsync
        ? await this.sessionAdapter.resolveAdminAsync(input)
        : this.sessionAdapter.resolveAdmin(input);
    }
    if (surface === 'enterprise') {
      return this.sessionAdapter.resolveEnterpriseAsync
        ? await this.sessionAdapter.resolveEnterpriseAsync(input)
        : this.sessionAdapter.resolveEnterprise(input);
    }

    return this.sessionAdapter.resolveMiniappAsync
      ? await this.sessionAdapter.resolveMiniappAsync(input)
      : this.sessionAdapter.resolveMiniapp(input);
  }

}

function hasBearerCredential(value: string | string[] | undefined) {
  const authorization = Array.isArray(value) ? value[0] : value;
  return /^Bearer\s+\S+$/i.test(authorization?.trim() ?? '');
}
