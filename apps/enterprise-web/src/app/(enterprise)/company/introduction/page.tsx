import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyIntroductionStructureBoard } from '../../../../features/enterprise-pages/company-introduction-structure-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyIntroductionPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => (
        <CompanyIntroductionStructureBoard
          canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)}
        />
      )}
    </ProtectedEnterprisePage>
  );
}
