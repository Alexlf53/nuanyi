import { AdminShell } from '../../../features/admin-shell';
import { MemberShellPage } from '../../../features/platform-pages/members/member-shell-page';

export default function CompanyMembersRoute() {
  return (
    <AdminShell>
      <MemberShellPage kind="company" />
    </AdminShell>
  );
}
