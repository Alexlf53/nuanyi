import { SetMetadata } from '@nestjs/common';

import { RbacP0RouteKey } from './route-permission-registry';

export const REQUIRE_ROUTE_PERMISSION_METADATA_KEY = 'nuanyi:require-route-permission';

export function RequireRoutePermission(routeKey: RbacP0RouteKey) {
  return SetMetadata(REQUIRE_ROUTE_PERMISSION_METADATA_KEY, routeKey);
}
