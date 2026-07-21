import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyTalentDevelopmentBoard } from '../../../../features/enterprise-pages/company-talent-development-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyTalentDevelopmentPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => (
        <CompanyTalentDevelopmentBoard
          canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)}
        />
      )}
    </ProtectedEnterprisePage>
  );
}
