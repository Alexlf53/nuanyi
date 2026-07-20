import { cookies } from 'next/headers';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import type { EnterpriseSession } from '@nuanyi/shared-kernel';

import { getEnterpriseAuthSession, toEnterpriseSession } from '../../features/enterprise-session/enterprise-session';
import { EnterpriseShell } from '../../features/enterprise-shell/enterprise-shell';

export default async function EnterpriseBusinessLayout({ children }: { children: ReactNode }) {
  const cookieStore = await cookies();
  const session = getEnterpriseLayoutSession(cookieStore.get('nuanyi_enterprise_session')?.value);

  return <EnterpriseShell session={session}>{children}</EnterpriseShell>;
}

function getEnterpriseLayoutSession(serializedSession: string | undefined): EnterpriseSession {
  try {
    return toEnterpriseSession(getEnterpriseAuthSession(serializedSession));
  } catch {
    redirect('/login');
  }
}
