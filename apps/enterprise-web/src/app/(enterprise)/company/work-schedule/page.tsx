import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyWorkScheduleBoard } from '../../../../features/enterprise-pages/company-work-schedule-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyWorkSchedulePage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => (
        <CompanyWorkScheduleBoard
          canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)}
        />
      )}
    </ProtectedEnterprisePage>
  );
}
