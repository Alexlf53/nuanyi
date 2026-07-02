import { AdminShell } from '../../../features/admin-shell';
import { LeadPlaceholderPage } from '../../../features/platform-pages';

export default function CompanyOnboardingLeadsRoute() {
  return (
    <AdminShell>
      <LeadPlaceholderPage description="企业入驻线索待接入" />
    </AdminShell>
  );
}
