import { Suspense, type ReactNode } from 'react';
import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { EnterprisePermissionCode, EnterpriseSession } from '@nuanyi/shared-kernel';

import {
  canAccessEnterpriseSystem,
  enterpriseCompanyAuthenticationRoute,
  getEnterpriseCompanyAuthGateFailureRoute,
  getEnterpriseCompanyAuthGate,
} from '../enterprise-session/enterprise-company-auth-gate';
import { EnterpriseContentLoading } from './enterprise-loading-state';
import { canAccessEnterpriseRoute } from './enterprise-protection';
import { NoPermissionPanel } from './no-permission-panel';

interface ProtectedEnterprisePageProps {
  requiredPermission: EnterprisePermissionCode;
  allowCompanyAuthenticationOnly?: boolean;
  children: ReactNode | ((session: EnterpriseSession) => ReactNode);
}

export async function ProtectedEnterprisePage({
  requiredPermission,
  allowCompanyAuthenticationOnly = false,
  children,
}: ProtectedEnterprisePageProps) {
  const cookieStore = await cookies();
  let gate: Awaited<ReturnType<typeof getEnterpriseCompanyAuthGate>>;
  try {
    gate = await getEnterpriseCompanyAuthGate(cookieStore.get('nuanyi_enterprise_session')?.value);
  } catch (error) {
    const failureRoute = getEnterpriseCompanyAuthGateFailureRoute(error);
    if (failureRoute) {
      redirect(failureRoute);
    }

    throw error;
  }
  if (!allowCompanyAuthenticationOnly && !canAccessEnterpriseSystem(gate.status)) {
    redirect(enterpriseCompanyAuthenticationRoute);
  }
  if (!canAccessEnterpriseRoute(gate.session, requiredPermission)) {
    redirect('/no-permission');
  }

  return (
    <Suspense fallback={<EnterpriseContentLoading />}>
      {typeof children === 'function' ? children(gate.session) : children}
    </Suspense>
  );
}

export { NoPermissionPanel };
