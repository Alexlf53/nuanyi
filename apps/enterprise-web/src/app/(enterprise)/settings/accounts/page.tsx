import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { AccountsManagementBoard } from '../../../../features/enterprise-pages/accounts-management-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function AccountsPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.RbacManage}>
      <AccountsManagementBoard />
    </ProtectedEnterprisePage>
  );
}
