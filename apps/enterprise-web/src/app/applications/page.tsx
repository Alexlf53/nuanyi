import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { ApplicationsManagementBoard } from '../../features/enterprise-pages/applications-management-board';
import { ProtectedEnterprisePage } from '../../features/enterprise-shell/protected-page';

export default function ApplicationsPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/applications"
      requiredPermission={EnterprisePermissionCode.ApplicationView}
    >
      {(session) => <ApplicationsManagementBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
