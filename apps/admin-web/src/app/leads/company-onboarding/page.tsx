import { AdminShell } from '../../../features/admin-shell';
import { OfficialLeadsPage } from '../../../features/platform-pages/official-leads/official-leads-page';
import { companyOnboardingOfficialLeadsApi } from '../../../features/platform-pages/official-leads/official-leads-api';

export default function CompanyOnboardingLeadsRoute() {
  return (
    <AdminShell>
      <OfficialLeadsPage
        title="企业入驻线索"
        emptyText="暂无企业入驻官网线索"
        keywordPlaceholder="输入企业名称、联系人或联系电话"
        kind="company_onboarding"
        api={companyOnboardingOfficialLeadsApi}
      />
    </AdminShell>
  );
}
