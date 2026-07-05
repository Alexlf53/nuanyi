import { Injectable } from '@nestjs/common';

import { createAuthHttpException } from './auth-error-response';
import { RequestContext, RequestPermissionCode } from './request-context';
import {
  RbacP0RouteKey,
  getRequiredRoutePermissions,
} from './route-permission-registry';

export function createPermissionDeniedException() {
  return createAuthHttpException(403, 'AUTH_PERMISSION_DENIED', '没有操作权限');
}

@Injectable()
export class AuthorizationPolicyService {
  assertPermissions(context: RequestContext, requiredPermissions: readonly RequestPermissionCode[]): void {
    if (!requiredPermissions.every((permission) => context.permissions.includes(permission))) {
      throw createPermissionDeniedException();
    }
  }

  assertRoutePermission(context: RequestContext, routeKey: RbacP0RouteKey): void {
    this.assertPermissions(context, getRequiredRoutePermissions(routeKey));
  }
}
