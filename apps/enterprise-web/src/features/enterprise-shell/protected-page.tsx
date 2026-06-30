import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import type { EnterprisePermissionCode, EnterpriseSession } from '@nuanyi/shared-kernel';

import { getEnterpriseSession } from '../enterprise-session/enterprise-session';
import { canAccessEnterpriseRoute, resolveEnterpriseMockRole } from './enterprise-protection';
import { EnterpriseShell } from './enterprise-shell';
import { NoPermissionPanel } from './no-permission-panel';

interface ProtectedEnterprisePageProps {
  activeHref: string;
  requiredPermission: EnterprisePermissionCode;
  pageTitle?: string;
  children: ReactNode | ((session: EnterpriseSession) => ReactNode);
}

export async function ProtectedEnterprisePage({
  activeHref,
  requiredPermission,
  pageTitle,
  children,
}: ProtectedEnterprisePageProps) {
  const cookieStore = await cookies();
  const cookieRole = cookieStore.get('nuanyi_enterprise_mock_role')?.value;
  const sessionRole = resolveEnterpriseMockRole(cookieRole);

  if (!sessionRole) {
    return <NoPermissionPanel title="请先登录企业端" subTitle="当前没有有效的企业端 mock 会话，请返回登录页选择管理员或 HR 账号。" />;
  }

  const session = await getEnterpriseSession(sessionRole);

  if (!canAccessEnterpriseRoute(session, requiredPermission)) {
    return (
      <EnterpriseShell session={session} activeHref={activeHref} pageTitle={pageTitle}>
        <NoPermissionPanel />
      </EnterpriseShell>
    );
  }

  return (
    <EnterpriseShell session={session} activeHref={activeHref} pageTitle={pageTitle}>
      {typeof children === 'function' ? children(session) : children}
    </EnterpriseShell>
  );
}

export { NoPermissionPanel };
