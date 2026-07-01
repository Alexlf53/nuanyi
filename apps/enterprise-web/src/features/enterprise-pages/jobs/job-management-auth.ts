import { CompanyAuthStatus, type EnterpriseSession } from '@nuanyi/shared-kernel';

export function canManageEnterpriseJobs(session: EnterpriseSession): boolean {
  return session.company.authStatus === CompanyAuthStatus.Approved;
}
