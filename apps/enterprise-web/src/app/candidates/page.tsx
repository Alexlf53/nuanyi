import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CandidatesManagementBoard } from '../../features/enterprise-pages/candidates-management-board';
import { ProtectedEnterprisePage } from '../../features/enterprise-shell/protected-page';

export default function CandidatesPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/candidates"
      requiredPermission={EnterprisePermissionCode.ApplicationView}
    >
      {(session) => <CandidatesManagementBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
