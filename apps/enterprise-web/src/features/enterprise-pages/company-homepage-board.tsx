'use client';

import { EnterprisePermissionCode, type EnterpriseSession } from '@nuanyi/shared-kernel';

import { CompanyWorkScheduleBoard } from './company-work-schedule-board';
import { CompanyContentShell } from './company-content-shell';

export function CompanyHomepageBoard({ session }: { session: EnterpriseSession }) {
  return (
    <CompanyContentShell activePath="/company/work-schedule">
      <CompanyWorkScheduleBoard canEdit={session.permissions.includes(EnterprisePermissionCode.CompanyEdit)} />
    </CompanyContentShell>
  );
}
