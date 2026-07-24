import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyWorkScheduleBoard } from '../../../../features/enterprise-pages/company-work-schedule-board';
import { CompanyContentShell } from '../../../../features/enterprise-pages/company-content-shell';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyWorkSchedulePage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => (
        <CompanyContentShell activePath="/company/work-schedule">
          <CompanyWorkScheduleBoard canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)} />
        </CompanyContentShell>
      )}
    </ProtectedEnterprisePage>
  );
}
