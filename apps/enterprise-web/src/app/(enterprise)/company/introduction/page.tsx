import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyIntroductionBoard } from '../../../../features/enterprise-pages/company-introduction-readiness-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyIntroductionPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => <CompanyIntroductionBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
