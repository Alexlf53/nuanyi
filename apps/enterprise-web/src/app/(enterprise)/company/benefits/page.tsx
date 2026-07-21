import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyBenefitsDictionaryBoard } from '../../../../features/enterprise-pages/company-benefits-dictionary-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyBenefitsPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => (
        <CompanyBenefitsDictionaryBoard
          canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)}
        />
      )}
    </ProtectedEnterprisePage>
  );
}
