import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyTalentDevelopmentBoard } from '../../../../features/enterprise-pages/company-talent-development-readiness-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyTalentDevelopmentPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => <CompanyTalentDevelopmentBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
