import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { CompanyContentReadinessBoard } from '../../../features/enterprise-pages/company-content-readiness-board';
import { ProtectedEnterprisePage } from '../../../features/enterprise-shell/protected-page';

export default function CompanyBusinessPage() {
  return (
    <ProtectedEnterprisePage
      activeHref="/company/business"
      requiredPermission={EnterprisePermissionCode.CompanyView}
      pageTitle="主营业务"
    >
      <CompanyContentReadinessBoard
        title="主营业务"
        description="主营业务将用于展示公司的核心产品、服务与行业能力。"
        stopLine="当前公司资料 API 未提供主营业务字段和稳定写入契约。"
      />
    </ProtectedEnterprisePage>
  );
}
