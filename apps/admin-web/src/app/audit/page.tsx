import { AdminShell } from '../../features/admin-shell';
import { AuditPage } from '../../features/platform-pages';

export default function AuditRoute() {
  return (
    <AdminShell>
      <AuditPage />
    </AdminShell>
  );
}
