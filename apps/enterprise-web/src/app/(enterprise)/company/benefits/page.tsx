import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyBenefitsBoard } from '../../../../features/enterprise-pages/company-benefits-readiness-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyBenefitsPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => <CompanyBenefitsBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
