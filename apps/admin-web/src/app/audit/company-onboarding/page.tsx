import { Suspense } from 'react';
import { AdminShell } from '../../../features/admin-shell';
import { AuditPage } from '../../../features/platform-pages';

export default function CompanyOnboardingAuditRoute() {
  return (
    <AdminShell>
      <Suspense fallback={null}>
        <AuditPage />
      </Suspense>
    </AdminShell>
  );
}
