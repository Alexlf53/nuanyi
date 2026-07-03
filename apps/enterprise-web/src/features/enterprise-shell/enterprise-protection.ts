import type { EnterprisePermissionCode, EnterpriseSession } from '@nuanyi/shared-kernel';
import { hasEnterprisePermission } from '@nuanyi/shared-kernel';

import type { EnterpriseMockRole } from '../enterprise-session/enterprise-session';

export function resolveEnterpriseMockRole(cookieRole: string | undefined): EnterpriseMockRole | null {
  // Dev-only role cookies must be explicit so anonymous users never become admins.
  return cookieRole === 'hr' || cookieRole === 'admin' ? cookieRole : null;
}

export function canAccessEnterpriseRoute(
  session: EnterpriseSession,
  requiredPermission: EnterprisePermissionCode,
): boolean {
  // Route access only depends on shared-kernel permission codes.
  return hasEnterprisePermission(session, requiredPermission);
}
