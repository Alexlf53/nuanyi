import { AdminShell } from '../../../features/admin-shell';
import { LogsPage } from '../../../features/platform-pages';

export default function LogsRoute() {
  return (
    <AdminShell>
      <LogsPage />
    </AdminShell>
  );
}
