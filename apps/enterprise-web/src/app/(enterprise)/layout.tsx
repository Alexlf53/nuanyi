import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import {
  canAccessEnterpriseSystem,
  enterpriseCompanyAuthenticationRoute,
  getEnterpriseCompanyAuthGateFailureRoute,
  getEnterpriseCompanyAuthGate,
} from '../../features/enterprise-session/enterprise-company-auth-gate';
import { EnterpriseShell } from '../../features/enterprise-shell/enterprise-shell';

export default async function EnterpriseBusinessLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const gate = await getEnterpriseLayoutGate(cookieStore.get('nuanyi_enterprise_session')?.value);

  if (!canAccessEnterpriseSystem(gate.status)) {
    redirect(enterpriseCompanyAuthenticationRoute);
  }

  return <EnterpriseShell session={gate.session}>{children}</EnterpriseShell>;
}

async function getEnterpriseLayoutGate(serializedSession: string | undefined) {
  try {
    return await getEnterpriseCompanyAuthGate(serializedSession);
  } catch (error) {
    const failureRoute = getEnterpriseCompanyAuthGateFailureRoute(error);
    if (failureRoute) {
      redirect(failureRoute);
    }

    throw error;
  }
}
