import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';
import { TalentJobSearchBoard } from '../../../../features/enterprise-pages/talent-job-search/talent-job-search-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default async function EnterpriseCandidatesByJobPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.ApplicationView}>
      {(session) => <TalentJobSearchBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
