import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyBenefitsDictionaryBoard } from '../../../../features/enterprise-pages/company-benefits-dictionary-board';
import { CompanyContentShell } from '../../../../features/enterprise-pages/company-content-shell';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyBenefitsPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => (
        <CompanyContentShell activePath="/company/benefits">
          <CompanyBenefitsDictionaryBoard canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)} />
        </CompanyContentShell>
      )}
    </ProtectedEnterprisePage>
  );
}
