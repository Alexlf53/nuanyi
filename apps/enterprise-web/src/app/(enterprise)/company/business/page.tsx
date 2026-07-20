import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyBusinessBoard } from '../../../../features/enterprise-pages/company-business-readiness-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyBusinessPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => <CompanyBusinessBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
