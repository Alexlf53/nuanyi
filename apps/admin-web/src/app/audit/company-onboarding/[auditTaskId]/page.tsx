import { AdminShell } from '../../../../features/admin-shell';
import { CompanyDetailPage } from '../../../../features/platform-pages/audit/company-detail-page';

export default function CompanyOnboardingAuditDetailRoute() {
  return (
    <AdminShell>
      <CompanyDetailPage />
    </AdminShell>
  );
}
