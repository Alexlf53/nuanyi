import { AdminShell } from '../../../features/admin-shell';
import { AuditPage } from '../../../features/platform-pages';

export default function CompanyOnboardingAuditRoute() {
  return (
    <AdminShell>
      <AuditPage />
    </AdminShell>
  );
}
