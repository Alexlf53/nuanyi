import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { InterviewsManagementBoard } from '../../features/enterprise-pages/interviews-management-board';
import { ProtectedEnterprisePage } from '../../features/enterprise-shell/protected-page';

export default function InterviewsPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/interviews"
      requiredPermission={EnterprisePermissionCode.InterviewView}
    >
      {(session) => <InterviewsManagementBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
