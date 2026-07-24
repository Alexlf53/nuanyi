import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyTalentDevelopmentBoard } from '../../../../features/enterprise-pages/company-talent-development-board';
import { CompanyContentShell } from '../../../../features/enterprise-pages/company-content-shell';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyTalentDevelopmentPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => (
        <CompanyContentShell activePath="/company/talent-development">
          <CompanyTalentDevelopmentBoard canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)} />
        </CompanyContentShell>
      )}
    </ProtectedEnterprisePage>
  );
}
