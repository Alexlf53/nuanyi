import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyProfileBoard } from '../../../features/enterprise-pages/company-profile-board';
import { ProtectedEnterprisePage } from '../../../features/enterprise-shell/protected-page';

export default function CompanyProfilePage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/company/profile"
      requiredPermission={EnterprisePermissionCode.CompanyView}
      pageTitle="公司基本信息"
    >
      {(session) => <CompanyProfileBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
