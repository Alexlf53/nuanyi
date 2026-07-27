import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import {
  getEnterpriseCompanyAuthGate,
  getEnterpriseCompanyAuthGateFailureRoute,
} from '../../features/enterprise-session/enterprise-company-auth-gate';

export default async function CompanyAuthenticationLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();

  try {
    await getEnterpriseCompanyAuthGate(cookieStore.get('nuanyi_enterprise_session')?.value);
  } catch (error) {
    const failureRoute = getEnterpriseCompanyAuthGateFailureRoute(error);
    if (failureRoute) {
      redirect(failureRoute);
    }

    throw error;
  }

  return children;
}
