import { AdminShell } from '../../features/admin-shell';
import { InterviewsPage } from '../../features/platform-pages';

export default function InterviewsRoute() {
  return (
    <AdminShell>
      <InterviewsPage />
    </AdminShell>
  );
}
