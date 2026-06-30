import { AdminShell } from '../../../features/admin-shell';
import { JobAuditPage } from '../../../features/platform-pages';

export default function JobPostingAuditRoute() {
  return (
    <AdminShell>
      <JobAuditPage />
    </AdminShell>
  );
}
