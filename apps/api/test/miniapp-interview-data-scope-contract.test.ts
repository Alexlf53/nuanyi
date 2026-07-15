import assert from 'node:assert/strict';
import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { InterviewStatus } from '@nuanyi/shared-kernel';

import { EnterpriseApplicationApplicationService } from '../src/modules/apps/enterprise/applications/application.application-service';
import { MiniappInterviewApplicationService } from '../src/modules/apps/miniapp/interviews/interview.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';

async function createInvitedInterview() {
  const domain = new ResumeLeadDomainService();
  const messages = new StationMessageService(new StationMessageRepository());
  const enterprise = new EnterpriseApplicationApplicationService(domain, null, undefined, messages);
  const miniapp = new MiniappInterviewApplicationService(domain, messages);
  await enterprise.markSuitable(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-1',
    { remark: '进入邀约流程' },
  );
  const invited = await enterprise.inviteInterview(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-1',
    { remark: '请确认面试' },
  );

  return { miniapp, interviewId: invited.interview?.interviewId as string };
}

async function run() {
  const { miniapp, interviewId } = await createInvitedInterview();

  await assert.rejects(
    () => miniapp.getDetail({ userId: 'user-other' }, interviewId),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.equal((error as ForbiddenException).getResponse().error.code, 'AUTH_DATA_SCOPE_DENIED');
      return true;
    },
  );

  await assert.rejects(
    () => miniapp.accept({ userId: 'user-other' }, interviewId, { remark: '越权接受' }),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.equal((error as ForbiddenException).getResponse().error.code, 'AUTH_DATA_SCOPE_DENIED');
      return true;
    },
  );

  await assert.rejects(
    () => miniapp.reject({ userId: 'user-other' }, interviewId, { remark: '越权拒绝' }),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.equal((error as ForbiddenException).getResponse().error.code, 'AUTH_DATA_SCOPE_DENIED');
      return true;
    },
  );

  await assert.rejects(
    () => miniapp.accept({ userId: 'user-demo-1' }, 'missing-interview', {}),
    (error) => {
      assert.equal(error instanceof NotFoundException, true);
      return true;
    },
  );

  const acceptedFixture = await createInvitedInterview();
  const accepted = await acceptedFixture.miniapp.accept(
    { userId: 'user-demo-1' },
    acceptedFixture.interviewId,
    { remark: '接受邀约' },
  );
  assert.equal(accepted.interview.status, InterviewStatus.PendingInterview);

  const rejectedFixture = await createInvitedInterview();
  const rejected = await rejectedFixture.miniapp.reject(
    { userId: 'user-demo-1' },
    rejectedFixture.interviewId,
    { remark: '拒绝邀约' },
  );
  assert.equal(rejected.interview.status, InterviewStatus.Rejected);
}

void run().then(() => console.log('miniapp interview data scope contract passed'));
