import { AdminShell } from '../../../features/admin-shell';
import { MemberShellPage } from '../../../features/platform-pages/members/member-shell-page';

export default function DisabilityMembersRoute() {
  return (
    <AdminShell>
      <MemberShellPage kind="disability" />
    </AdminShell>
  );
}
