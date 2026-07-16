import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyBenefitsReadinessBoard } from '../../../features/enterprise-pages/company-benefits-readiness-board';
import { ProtectedEnterprisePage } from '../../../features/enterprise-shell/protected-page';

export default function CompanyBenefitsPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/company/benefits"
      requiredPermission={EnterprisePermissionCode.CompanyView}
      pageTitle="公司福利"
    >
      <CompanyBenefitsReadinessBoard />
    </ProtectedEnterprisePage>
  );
}
