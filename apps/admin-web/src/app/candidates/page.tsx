import { AdminShell } from '../../features/admin-shell';
import { CandidatesPage } from '../../features/platform-pages/candidates/candidates-page';

export default function CandidatesRoutePage() {
  return (
    <AdminShell>
      <CandidatesPage />
    </AdminShell>
  );
}
