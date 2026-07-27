import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyProfileBoard } from '../../../../features/enterprise-pages/company-profile-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyProfilePage() {
  return (
    <ProtectedEnterprisePage
      requiredPermission={EnterprisePermissionCode.CompanyView}
      allowCompanyAuthenticationOnly
    >
      {(session) => <CompanyProfileBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
