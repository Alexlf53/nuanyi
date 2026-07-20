import { Suspense, type ReactNode } from 'react';
import { cookies } from 'next/headers';
import type { EnterprisePermissionCode, EnterpriseSession } from '@nuanyi/shared-kernel';

import { getEnterpriseAuthSession, toEnterpriseSession } from '../enterprise-session/enterprise-session';
import { EnterpriseContentLoading } from './enterprise-loading-state';
import { canAccessEnterpriseRoute } from './enterprise-protection';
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
  let session: EnterpriseSession;
  try {
    session = toEnterpriseSession(getEnterpriseAuthSession(cookieStore.get('nuanyi_enterprise_session')?.value));
  } catch (error) {
    return <NoPermissionPanel title="请先登录企业端" subTitle={error instanceof Error ? error.message : '企业登录状态无效，请重新登录。'} />;
  }
  if (!canAccessEnterpriseRoute(session, requiredPermission)) {
    return (
      <EnterpriseShell
        session={session}
        activeHref={activeHref}
        pageTitle={pageTitle}
      >
        <NoPermissionPanel />
      </EnterpriseShell>
    );
  }

  return (
    <EnterpriseShell
      session={session}
      activeHref={activeHref}
      pageTitle={pageTitle}
    >
      <Suspense fallback={<EnterpriseContentLoading />}>
        {typeof children === 'function' ? children(session) : children}
      </Suspense>
    </EnterpriseShell>
  );
}

export { NoPermissionPanel };
