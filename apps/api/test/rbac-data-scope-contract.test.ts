import assert from 'node:assert/strict';
import { ForbiddenException } from '@nestjs/common';
import { PLATFORM_ROLE_PERMISSION_PRESETS, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AdminApplicationLeadApplicationService } from '../src/modules/apps/admin/application-leads/application-lead.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { UnconfiguredAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';

function createService(domain = new ResumeLeadDomainService()) {
  return new AdminApplicationLeadApplicationService(
    domain,
    new UnconfiguredAuditLogWriter(),
    new StationMessageService(new StationMessageRepository()),
    new AdminSessionService(),
  );
}

function adminContext(accountId: string, role: PlatformRoleCode) {
  const actor = { actorId: accountId, actorType: 'platform_admin' as const, accountId };
  return createRequestContext({ actor, source: 'admin', roles: [role], permissions: [...PLATFORM_ROLE_PERMISSION_PRESETS[role]] });
}

async function runRbacDataScopeContract() {
  const domain = new ResumeLeadDomainService();
  const service = createService(domain);

  await service.assign(
    adminContext('admin-data-scope-admin', PlatformRoleCode.PlatformAdmin),
    'lead-demo-1',
    { assignedTo: 'service-staff-1' },
  );

  await assert.rejects(
    () =>
      service.follow(
        adminContext('service-staff-2', PlatformRoleCode.ServiceStaff),
        'lead-demo-1',
        { contactTarget: 'candidate', note: '不能跟进他人线索' },
      ),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.deepEqual((error as ForbiddenException).getResponse(), {
        success: false,
        error: {
          code: 'AUTH_DATA_SCOPE_DENIED',
          message: '无权操作当前数据',
        },
      });

      return true;
    },
  );

  const followed = await service.follow(
    adminContext('service-staff-1', PlatformRoleCode.ServiceStaff),
    'lead-demo-1',
    { contactTarget: 'candidate', note: '本人线索允许跟进' },
  );
  assert.equal(followed.leadStatus, 'following');

  await service.assign(
    adminContext('admin-data-scope-admin', PlatformRoleCode.PlatformAdmin),
    'lead-demo-2',
    { assignedTo: 'service-staff-2' },
  );
  const supervisorFollowed = await service.follow(
    adminContext('service-supervisor-1', PlatformRoleCode.ServiceSupervisor),
    'lead-demo-2',
    { contactTarget: 'enterprise', note: '主管允许跨本人线索跟进' },
  );
  assert.equal(supervisorFollowed.leadStatus, 'following');

  await assert.rejects(
    () =>
      service.complete(
        adminContext('service-staff-1', PlatformRoleCode.ServiceStaff),
        'lead-demo-2',
        { completionReason: 'matched_success' },
      ),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.deepEqual((error as ForbiddenException).getResponse(), {
        success: false,
        error: {
          code: 'AUTH_DATA_SCOPE_DENIED',
          message: '无权操作当前数据',
        },
      });

      return true;
    },
  );
}

void runRbacDataScopeContract().then(() => {
  console.log('rbac data scope contract passed');
});
