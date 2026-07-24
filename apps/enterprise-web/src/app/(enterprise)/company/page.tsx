import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyHomepageBoard } from '../../../features/enterprise-pages/company-homepage-board';
import { ProtectedEnterprisePage } from '../../../features/enterprise-shell/protected-page';

export default function CompanyPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => <CompanyHomepageBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
