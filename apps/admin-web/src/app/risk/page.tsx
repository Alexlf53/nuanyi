import { AdminShell } from '../../features/admin-shell';
import { RiskPage } from '../../features/platform-pages';

export default function RiskRoute() {
  return (
    <AdminShell>
      <RiskPage />
    </AdminShell>
  );
}
