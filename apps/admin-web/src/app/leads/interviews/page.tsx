import { AdminShell } from '../../../features/admin-shell';
import { InterviewsPage } from '../../../features/platform-pages';

export default function LeadInterviewRecordsRoute() {
  return (
    <AdminShell>
      <InterviewsPage />
    </AdminShell>
  );
}
