import { AdminShell } from '../../../features/admin-shell';
import { RolesPage } from '../../../features/platform-pages';

export default function RolesRoute() {
  return (
    <AdminShell>
      <RolesPage />
    </AdminShell>
  );
}
