import assert from 'node:assert/strict';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AdminApplicationLeadApplicationService } from '../src/modules/apps/admin/application-leads/application-lead.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';

const permissions = [PlatformPermissionCode.LeadRead, PlatformPermissionCode.LeadAssign];
const staffContext = (accountId: string) => createRequestContext({
  source: 'admin',
  actor: { actorId: accountId, actorType: 'platform_admin', accountId },
  roles: [PlatformRoleCode.ServiceStaff],
  permissions,
});

const adminContext = createRequestContext({
  source: 'admin',
  actor: { actorId: 'application-lead-scope-admin', actorType: 'platform_admin', accountId: 'application-lead-scope-admin' },
  roles: [PlatformRoleCode.PlatformAdmin],
  permissions: Object.values(PlatformPermissionCode),
});

async function run() {
  const service = new AdminApplicationLeadApplicationService(new ResumeLeadDomainService());

  await service.assign(adminContext, 'lead-demo-1', { assignedTo: 'application-lead-scope-staff-1' });

  await assert.rejects(
    () => service.getDetail(staffContext('application-lead-scope-staff-2'), 'lead-demo-1'),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.equal((error as ForbiddenException).getResponse().error.code, 'AUTH_DATA_SCOPE_DENIED');
      return true;
    },
  );

  await assert.rejects(
    () => service.assign(staffContext('application-lead-scope-staff-2'), 'lead-demo-1', { assignedTo: 'application-lead-scope-staff-2' }),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.equal((error as ForbiddenException).getResponse().error.code, 'AUTH_DATA_SCOPE_DENIED');
      return true;
    },
  );

  await assert.rejects(
    () => service.getDetail(staffContext('application-lead-scope-staff-2'), 'missing-lead'),
    (error) => {
      assert.equal(error instanceof NotFoundException, true);
      return true;
    },
  );
}

void run().then(() => console.log('application lead data scope contract passed'));
