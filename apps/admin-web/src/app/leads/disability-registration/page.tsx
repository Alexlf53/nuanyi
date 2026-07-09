import { AdminShell } from '../../../features/admin-shell';
import { OfficialLeadsPage } from '../../../features/platform-pages/official-leads/official-leads-page';
import { disabilityRegistrationOfficialLeadsApi } from '../../../features/platform-pages/official-leads/official-leads-api';

export default function DisabilityRegistrationLeadsRoute() {
  return (
    <AdminShell>
      <OfficialLeadsPage
        title="残障注册线索"
        emptyText="暂无残障注册官网线索"
        keywordPlaceholder="输入联系人、联系电话或跟进备注"
        kind="disability_registration"
        api={disabilityRegistrationOfficialLeadsApi}
      />
    </AdminShell>
  );
}
