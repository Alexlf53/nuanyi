import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyProfileBoard } from '../../../../features/enterprise-pages/company-profile-board';
import {
  getEnterpriseCompanyAuthGate,
  getEnterpriseCompanyAuthGateFailureRoute,
  shouldRenderEnterpriseShellForCompanyProfile,
} from '../../../../features/enterprise-session/enterprise-company-auth-gate';
import { EnterpriseShell } from '../../../../features/enterprise-shell/enterprise-shell';
import { canAccessEnterpriseRoute } from '../../../../features/enterprise-shell/enterprise-protection';

export default async function CompanyProfilePage() {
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

  if (!canAccessEnterpriseRoute(gate.session, EnterprisePermissionCode.CompanyView)) {
    redirect('/no-permission');
  }

  const content = <CompanyProfileBoard session={gate.session} />;

  return shouldRenderEnterpriseShellForCompanyProfile(gate.status)
    ? <EnterpriseShell session={gate.session}>{content}</EnterpriseShell>
    : content;
}
