import { AdminShell } from '../../../features/admin-shell';
import { LeadPlaceholderPage } from '../../../features/platform-pages';

export default function DisabilityRegistrationLeadsRoute() {
  return (
    <AdminShell>
      <LeadPlaceholderPage description="残障注册线索待接入" />
    </AdminShell>
  );
}
