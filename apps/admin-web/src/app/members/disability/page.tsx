import { AdminShell } from '../../../features/admin-shell';
import { DisabledMembersPage } from '../../../features/platform-pages/members/disabled-members-page';

export default function DisabilityMembersRoute() {
  return (
    <AdminShell>
      <DisabledMembersPage />
    </AdminShell>
  );
}
