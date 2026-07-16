import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyContentReadinessBoard } from '../../../features/enterprise-pages/company-content-readiness-board';
import { ProtectedEnterprisePage } from '../../../features/enterprise-shell/protected-page';

export default function CompanyAlbumPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/company/album"
      requiredPermission={EnterprisePermissionCode.CompanyView}
      pageTitle="公司相册"
    >
      <CompanyContentReadinessBoard
        title="公司相册"
        description="公司相册将用于展示办公环境、团队活动与公司文化。"
        stopLine="当前仅支持公司 Logo 和营业执照材料，未提供相册文件上传、存储或材料契约。"
      />
    </ProtectedEnterprisePage>
  );
}
