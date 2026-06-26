import type { EnterprisePermissionCode, EnterpriseSession } from '@nuanyi/shared-kernel';
import { hasEnterprisePermission } from '@nuanyi/shared-kernel';

import type { EnterpriseMockRole } from '../enterprise-session/enterprise-session';

export function resolveEnterpriseMockRole(cookieRole: string | undefined): EnterpriseMockRole | null {
  // 当前企业端仍是前端 mock 会话，只有显式 cookie 才能进入对应账号，避免无 cookie 静默变成管理员。
  return cookieRole === 'hr' || cookieRole === 'admin' ? cookieRole : null;
}

export function canAccessEnterpriseRoute(
  session: EnterpriseSession,
  requiredPermission: EnterprisePermissionCode,
): boolean {
  // 路由放行只看 shared-kernel 权限码，避免页面里散落 HR/管理员 if/else。
  return hasEnterprisePermission(session, requiredPermission);
}
