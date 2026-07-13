import type { EnterprisePermissionCode, EnterpriseSession } from '@nuanyi/shared-kernel';
import { hasEnterprisePermission } from '@nuanyi/shared-kernel';

export function canAccessEnterpriseRoute(
  session: EnterpriseSession,
  requiredPermission: EnterprisePermissionCode,
): boolean {
  // Route access only depends on shared-kernel permission codes.
  return hasEnterprisePermission(session, requiredPermission);
}
