import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyAlbumBoard } from '../../../../features/enterprise-pages/company-album-board';
import { CompanyContentShell } from '../../../../features/enterprise-pages/company-content-shell';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyAlbumPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => (
        <CompanyContentShell activePath="/company/album">
          <CompanyAlbumBoard canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)} />
        </CompanyContentShell>
      )}
    </ProtectedEnterprisePage>
  );
}
