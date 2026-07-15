import type { ReactNode } from 'react';
import { cookies } from 'next/headers';
import type { EnterprisePermissionCode, EnterpriseSession } from '@nuanyi/shared-kernel';

import {
  createCompanyOnboardingSessionContext,
  getCompanyProfileLogoUrl,
  getCurrentCompanyProfile,
} from '../enterprise-pages/company/company-onboarding-api-adapter';
import { getEnterpriseAuthSession, toEnterpriseSession } from '../enterprise-session/enterprise-session';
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
  const companyLogoUrl = await loadEnterpriseShellCompanyLogoUrl(session);

  if (!canAccessEnterpriseRoute(session, requiredPermission)) {
    return (
      <EnterpriseShell
        session={session}
        activeHref={activeHref}
        pageTitle={pageTitle}
        companyLogoUrl={companyLogoUrl}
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
      companyLogoUrl={companyLogoUrl}
    >
      {typeof children === 'function' ? children(session) : children}
    </EnterpriseShell>
  );
}

export { NoPermissionPanel };

async function loadEnterpriseShellCompanyLogoUrl(session: EnterpriseSession): Promise<string | undefined> {
  try {
    const state = await getCurrentCompanyProfile(createCompanyOnboardingSessionContext(session));
    return getCompanyProfileLogoUrl(state);
  } catch {
    return undefined;
  }
}
