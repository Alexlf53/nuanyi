import { Suspense, type ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { EnterprisePermissionCode, EnterpriseSession } from '@nuanyi/shared-kernel';

import { getEnterpriseAuthSession, toEnterpriseSession } from '../enterprise-session/enterprise-session';
import { EnterpriseContentLoading } from './enterprise-loading-state';
import { canAccessEnterpriseRoute } from './enterprise-protection';
import { NoPermissionPanel } from './no-permission-panel';

interface ProtectedEnterprisePageProps {
  requiredPermission: EnterprisePermissionCode;
  children: ReactNode | ((session: EnterpriseSession) => ReactNode);
}

export async function ProtectedEnterprisePage({
  requiredPermission,
  children,
}: ProtectedEnterprisePageProps) {
  const cookieStore = await cookies();
  let session: EnterpriseSession;
  try {
    session = toEnterpriseSession(getEnterpriseAuthSession(cookieStore.get('nuanyi_enterprise_session')?.value));
  } catch {
    redirect('/login');
  }
  if (!canAccessEnterpriseRoute(session, requiredPermission)) {
    redirect('/no-permission');
  }

  return (
    <Suspense fallback={<EnterpriseContentLoading />}>
      {typeof children === 'function' ? children(session) : children}
    </Suspense>
  );
}

export { NoPermissionPanel };
