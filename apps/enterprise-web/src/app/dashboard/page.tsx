import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { DashboardWorkbenchBoard } from '../../features/enterprise-pages/dashboard-workbench-board';
import { ProtectedEnterprisePage } from '../../features/enterprise-shell/protected-page';

export default function DashboardPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/dashboard"
      requiredPermission={EnterprisePermissionCode.DashboardView}
    >
      {(session) => <DashboardWorkbenchBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
