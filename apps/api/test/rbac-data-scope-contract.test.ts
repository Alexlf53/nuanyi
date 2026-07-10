import assert from 'node:assert/strict';
import { ForbiddenException } from '@nestjs/common';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AdminApplicationLeadApplicationService } from '../src/modules/apps/admin/application-leads/application-lead.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { UnconfiguredAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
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

async function runRbacDataScopeContract() {
  const domain = new ResumeLeadDomainService();
  const service = createService(domain);

  await service.assign(
    { accountId: 'admin-data-scope-admin', roleCode: PlatformRoleCode.PlatformAdmin },
    'lead-demo-1',
    { assignedTo: 'service-staff-1' },
  );

  await assert.rejects(
    () =>
      service.follow(
        { accountId: 'service-staff-2', roleCode: PlatformRoleCode.ServiceStaff },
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
    { accountId: 'service-staff-1', roleCode: PlatformRoleCode.ServiceStaff },
    'lead-demo-1',
    { contactTarget: 'candidate', note: '本人线索允许跟进' },
  );
  assert.equal(followed.leadStatus, 'following');

  await service.assign(
    { accountId: 'admin-data-scope-admin', roleCode: PlatformRoleCode.PlatformAdmin },
    'lead-demo-2',
    { assignedTo: 'service-staff-2' },
  );
  const supervisorFollowed = await service.follow(
    { accountId: 'service-supervisor-1', roleCode: PlatformRoleCode.ServiceSupervisor },
    'lead-demo-2',
    { contactTarget: 'enterprise', note: '主管允许跨本人线索跟进' },
  );
  assert.equal(supervisorFollowed.leadStatus, 'following');

  await assert.rejects(
    () =>
      service.complete(
        { accountId: 'service-staff-1', roleCode: PlatformRoleCode.ServiceStaff },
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
