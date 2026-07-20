import { Suspense } from 'react';
import { AuditPage } from '../../../features/platform-pages';

export default function CompanyOnboardingAuditRoute() {
  return (
      <Suspense fallback={null}>
        <AuditPage />
      </Suspense>
  );
}
