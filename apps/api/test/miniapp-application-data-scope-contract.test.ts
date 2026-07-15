import assert from 'node:assert/strict';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { ApplicationStatus } from '@nuanyi/shared-kernel';

import { MiniappApplicationApplicationService } from '../src/modules/apps/miniapp/applications/application.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';

async function run() {
  const service = new MiniappApplicationApplicationService(
    new ResumeLeadDomainService(),
    new StationMessageService(new StationMessageRepository()),
  );

  await assert.rejects(
    () => service.getDetail({ userId: 'user-other' }, 'application-demo-1'),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.equal((error as ForbiddenException).getResponse().error.code, 'AUTH_DATA_SCOPE_DENIED');
      return true;
    },
  );

  await assert.rejects(
    () => service.cancel({ userId: 'user-other' }, 'application-demo-1', { reason: '越权取消' }),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.equal((error as ForbiddenException).getResponse().error.code, 'AUTH_DATA_SCOPE_DENIED');
      return true;
    },
  );

  await assert.rejects(
    () => service.getDetail({ userId: 'user-demo-1' }, 'missing-application'),
    (error) => {
      assert.equal(error instanceof NotFoundException, true);
      return true;
    },
  );

  await assert.rejects(
    () => service.cancel({ userId: 'user-demo-1' }, 'missing-application', { reason: '不存在投递' }),
    (error) => {
      assert.equal(error instanceof NotFoundException, true);
      assert.equal((error as NotFoundException).getResponse().error.code, 'MINIAPP_APPLICATION_NOT_FOUND');
      return true;
    },
  );

  const cancelled = await service.cancel(
    { userId: 'user-demo-1' },
    'application-demo-1',
    { reason: '求职者主动取消' },
  );
  assert.equal(cancelled.status, ApplicationStatus.Cancelled);
}

void run().then(() => console.log('miniapp application data scope contract passed'));
