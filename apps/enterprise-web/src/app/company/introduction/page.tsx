import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyContentReadinessBoard } from '../../../features/enterprise-pages/company-content-readiness-board';
import { ProtectedEnterprisePage } from '../../../features/enterprise-shell/protected-page';

export default function CompanyIntroductionPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/company/introduction"
      requiredPermission={EnterprisePermissionCode.CompanyView}
      pageTitle="公司介绍"
    >
      <CompanyContentReadinessBoard
        title="公司介绍"
        description="公司介绍将用于展示公司文化、团队与发展故事。"
        stopLine="当前公司资料 API 未提供介绍字段和稳定写入契约。"
      />
    </ProtectedEnterprisePage>
  );
}
