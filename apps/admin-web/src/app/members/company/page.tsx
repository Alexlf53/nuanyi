import { AdminShell } from '../../../features/admin-shell';
import { CompanyMembersPage } from '../../../features/platform-pages/members/company-members-page';

export default function CompanyMembersRoute() {
  return (
    <AdminShell>
      <CompanyMembersPage />
    </AdminShell>
  );
}
