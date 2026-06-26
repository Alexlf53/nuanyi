import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { RolesManagementBoard } from '../../../features/enterprise-pages/roles-management-board';
import { ProtectedEnterprisePage } from '../../../features/enterprise-shell/protected-page';

export default function RolesPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/settings/roles"
      requiredPermission={EnterprisePermissionCode.RbacManage}
    >
      <RolesManagementBoard />
    </ProtectedEnterprisePage>
  );
}
