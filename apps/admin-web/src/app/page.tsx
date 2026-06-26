import { AdminShell } from '../features/admin-shell';
import { DashboardPage } from '../features/platform-pages';

export default function Home() {
  return (
    <AdminShell>
      <DashboardPage />
    </AdminShell>
  );
}
