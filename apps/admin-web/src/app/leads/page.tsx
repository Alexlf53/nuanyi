import { AdminShell } from '../../features/admin-shell';
import { LeadsPage } from '../../features/platform-pages';

export default function LeadsRoute() {
  return (
    <AdminShell>
      <LeadsPage />
    </AdminShell>
  );
}
