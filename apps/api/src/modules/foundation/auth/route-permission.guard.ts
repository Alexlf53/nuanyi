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

@Injectable()
export class RoutePermissionGuard implements CanActivate {
  constructor(
    @Inject(Reflector)
    private readonly reflector: Reflector,
    @Inject(AuthorizationPolicyService)
    private readonly authorizationPolicy: AuthorizationPolicyService,
    @Inject(SESSION_ADAPTER)
    private readonly sessionAdapter: SessionAdapterPort = new FailClosedSessionAdapter(),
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
      const headers = request.headers ?? {};
      const session = await this.resolveSession(metadata.surface, headers);

      if (!session) {
        if (
          metadata.dataScope === 'public' &&
          metadata.permissions.length === 0 &&
          !this.hasAuthAttempt(metadata.surface, headers)
        ) {
          return true;
        }

        throw createAuthHttpException(401, 'AUTH_REQUEST_CONTEXT_REQUIRED', '登录状态已失效');
      }

      request.requestContext = session.requestContext;
      // 后续 controller 仍读取 session header；Bearer 解析结果必须回填，避免同一请求在 guard 通过后又退回不可信 header。
      this.syncResolvedSessionHeaders(metadata.surface, headers, session);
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
    const usePersistedSession = Boolean(authorization || cookie);
    const input = {
      accountId: readHeader(surface === 'admin' ? 'x-admin-session-account-id' : 'x-enterprise-session-account-id'),
      roleCode: usePersistedSession
        ? undefined
        : readHeader(
        surface === 'admin' ? 'x-admin-session-role-code' : 'x-enterprise-session-role-code',
      ),
      companyId: readHeader('x-enterprise-session-company-id'),
      userId: readHeader('x-miniapp-session-user-id'),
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

  private hasAuthAttempt(
    surface: 'admin' | 'enterprise' | 'miniapp',
    headers: Record<string, string | string[] | undefined>,
  ): boolean {
    const readHeader = (name: string) => {
      const value = headers[name];
      return Array.isArray(value) ? value[0] : value;
    };

    if (readHeader('authorization')?.trim() || readHeader('cookie')?.trim()) {
      return true;
    }

    if (surface === 'admin') {
      return Boolean(readHeader('x-admin-session-account-id')?.trim());
    }

    if (surface === 'enterprise') {
      return Boolean(
        readHeader('x-enterprise-session-account-id')?.trim() ||
        readHeader('x-enterprise-session-company-id')?.trim(),
      );
    }

    return Boolean(readHeader('x-miniapp-session-user-id')?.trim());
  }

  private syncResolvedSessionHeaders(
    surface: 'admin' | 'enterprise' | 'miniapp',
    headers: Record<string, string | string[] | undefined>,
    session: { accountId?: string; companyId?: string; userId?: string; roles?: string[] },
  ) {
    if (surface === 'admin' && session.accountId) {
      headers['x-admin-session-account-id'] = session.accountId;
      return;
    }

    if (surface === 'enterprise' && session.accountId && session.companyId) {
      headers['x-enterprise-session-account-id'] = session.accountId;
      headers['x-enterprise-session-company-id'] = session.companyId;
      return;
    }

    if (surface === 'miniapp' && session.userId) {
      headers['x-miniapp-session-user-id'] = session.userId;
    }
  }
}
