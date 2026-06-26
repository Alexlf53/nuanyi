import { AdminShell } from '../../../features/admin-shell';
import { ConfigsPage } from '../../../features/platform-pages';

export default function ConfigsRoute() {
  return (
    <AdminShell>
      <ConfigsPage />
    </AdminShell>
  );
}
