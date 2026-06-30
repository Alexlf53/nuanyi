import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { JobsManagementBoard } from '../../features/enterprise-pages/jobs-management-board';
import { ProtectedEnterprisePage } from '../../features/enterprise-shell/protected-page';

export default function JobsPage() {
  return (
    <ProtectedEnterprisePage activeHref="/jobs" requiredPermission={EnterprisePermissionCode.JobView}>
      {(session) => <JobsManagementBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
