import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyAlbumBoard } from '../../../../features/enterprise-pages/company-album-board';
import { ProtectedEnterprisePage } from '../../../../features/enterprise-shell/protected-page';

export default function CompanyAlbumPage() {
  return (
    <ProtectedEnterprisePage requiredPermission={EnterprisePermissionCode.CompanyView}>
      {(session) => (
        <CompanyAlbumBoard
          canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)}
        />
      )}
    </ProtectedEnterprisePage>
  );
}
