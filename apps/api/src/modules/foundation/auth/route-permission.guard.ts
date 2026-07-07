import { CanActivate, ExecutionContext, Injectable } from '@nestjs/common';
import { Reflector } from '@nestjs/core';

import { AuthorizationPolicyService } from './authorization-policy';
import { createAuthHttpException } from './auth-error-response';
import {
  REQUIRE_ROUTE_PERMISSION_METADATA_KEY,
} from './route-permission.decorator';
import { RequestContext } from './request-context';
import { RbacP0RouteKey } from './route-permission-registry';

@Injectable()
export class RoutePermissionGuard implements CanActivate {
  constructor(
    private readonly reflector: Reflector,
    private readonly authorizationPolicy: AuthorizationPolicyService,
  ) {}

  canActivate(context: ExecutionContext): boolean {
    const routeKey = this.reflector.getAllAndOverride<RbacP0RouteKey | undefined>(
      REQUIRE_ROUTE_PERMISSION_METADATA_KEY,
      [context.getHandler(), context.getClass()],
    );

    if (!routeKey) {
      return true;
    }

    const request = context.switchToHttp().getRequest<{ requestContext?: RequestContext }>();
    if (!request.requestContext) {
      throw createAuthHttpException(401, 'AUTH_REQUEST_CONTEXT_REQUIRED', '登录状态已失效');
    }

    this.authorizationPolicy.assertRoutePermission(request.requestContext, routeKey);

    return true;
  }
}
