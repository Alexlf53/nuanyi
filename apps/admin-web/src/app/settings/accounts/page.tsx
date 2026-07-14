import { AdminShell } from '../../../features/admin-shell';
import { AccountsPage } from '../../../features/platform-pages/settings/accounts-page';

export default function AccountsRoute() {
  return (
    <AdminShell>
      <AccountsPage />
    </AdminShell>
  );
}
