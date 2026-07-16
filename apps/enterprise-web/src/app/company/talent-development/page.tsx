import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyContentReadinessBoard } from '../../../features/enterprise-pages/company-content-readiness-board';
import { ProtectedEnterprisePage } from '../../../features/enterprise-shell/protected-page';

export default function CompanyTalentDevelopmentPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/company/talent-development"
      requiredPermission={EnterprisePermissionCode.CompanyView}
      pageTitle="人才发展"
    >
      <CompanyContentReadinessBoard
        title="人才发展"
        description="人才发展将用于展示培养计划、晋升机制与成长路径。"
        stopLine="当前公司资料 API 未提供人才发展字段和稳定写入契约。"
      />
    </ProtectedEnterprisePage>
  );
}
