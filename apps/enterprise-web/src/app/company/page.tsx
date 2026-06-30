import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyProfileBoard } from '../../features/enterprise-pages/company-profile-board';
import { ProtectedEnterprisePage } from '../../features/enterprise-shell/protected-page';

export default function CompanyPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/company"
      requiredPermission={EnterprisePermissionCode.CompanyView}
      pageTitle="提交认证"
    >
      {(session) => <CompanyProfileBoard session={session} />}
    </ProtectedEnterprisePage>
  );
}
