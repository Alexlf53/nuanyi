import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyIntroductionStructureBoard } from '../../../../features/enterprise-pages/company-introduction-structure-board';
import { CompanyContentShell } from '../../../../features/enterprise-pages/company-content-shell';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyIntroductionPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => (
        <CompanyContentShell activePath="/company/introduction">
          <CompanyIntroductionStructureBoard canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)} />
        </CompanyContentShell>
      )}
    </ProtectedEnterprisePage>
  );
}
