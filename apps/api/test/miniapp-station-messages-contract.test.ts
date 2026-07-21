import assert from 'node:assert/strict';
import { MiniappApplicationApplicationService } from '../src/modules/apps/miniapp/applications/application.application-service';
import { MiniappMessageApplicationService } from '../src/modules/apps/miniapp/messages/message.application-service';
import { MiniappMessageController } from '../src/modules/apps/miniapp/messages/message.controller';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { EnterpriseApplicationApplicationService } from '../src/modules/apps/enterprise/applications/application.application-service';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { EnterpriseInterviewApplicationService } from '../src/modules/apps/enterprise/interviews/interview.application-service';
import { EnterpriseInterviewController } from '../src/modules/apps/enterprise/interviews/interview.controller';
import { MiniappInterviewApplicationService } from '../src/modules/apps/miniapp/interviews/interview.application-service';
import { MiniappInterviewController } from '../src/modules/apps/miniapp/interviews/interview.controller';
import { AdminDisabilityCertificationApplicationService } from '../src/modules/apps/admin/disability-certifications/disability-certification.application-service';
import { MiniappDisabilityCertificationApplicationService } from '../src/modules/apps/miniapp/disability-certification/disability-certification.application-service';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';
import { DisabilityCertificationRepository } from '../src/modules/domain/disability-certification/disability-certification.repository';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';

function createMessageHarness() {
  const messageService = new StationMessageService(new StationMessageRepository());
  const resumeLeadDomain = new ResumeLeadDomainService(new ResumeLeadRepository());
  const miniappApplicationService = new MiniappApplicationApplicationService(resumeLeadDomain, messageService);
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(
    resumeLeadDomain,
    null,
    undefined,
    new EnterpriseSessionService(),
    messageService,
  );
  const miniappInterviewController = new MiniappInterviewController(
    new MiniappInterviewApplicationService(resumeLeadDomain, messageService),
  );
  const enterpriseInterviewController = new EnterpriseInterviewController(
    new EnterpriseInterviewApplicationService(resumeLeadDomain, messageService),
  );
  const disabilityDomain = new DisabilityCertificationDomainService(new DisabilityCertificationRepository());
  const miniappDisabilityService = new MiniappDisabilityCertificationApplicationService(
    disabilityDomain,
    new MiniappSessionService(new HeaderSessionAdapter()),
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
  );
  const adminDisabilityService = new AdminDisabilityCertificationApplicationService(
    disabilityDomain,
    new AdminSessionService(new HeaderSessionAdapter()),
    messageService,
  );
  const miniappMessageController = new MiniappMessageController(new MiniappMessageApplicationService(messageService));

  return {
    miniappApplicationService,
    enterpriseApplicationService,
    miniappInterviewController,
    enterpriseInterviewController,
    miniappDisabilityService,
    adminDisabilityService,
    miniappMessageController,
  };
}

function miniappContext(userId: string) {
  return createRequestContext({
    source: 'miniapp',
    actor: { actorId: userId, actorType: 'miniapp_user', userId },
  });
}

function validCertificationSubmission() {
  return {
    disabilityType: '视力残疾',
    disabilityLevel: '二级',
    certificateNumber: '330106199005055678',
    certificateValidFrom: '2026-01-01',
    certificateValidTo: '2031-01-01',
    materials: [
      {
        fileName: 'certification.png',
        fileUrl: 'https://assets.example.com/disability/user-acceptance/certification.png',
        mimeType: 'image/png',
        fileSize: 2048,
      },
    ],
  };
}

async function runStationMessageContract() {
  const {
    miniappApplicationService,
    enterpriseApplicationService,
    miniappInterviewController,
    enterpriseInterviewController,
    miniappDisabilityService,
    adminDisabilityService,
    miniappMessageController,
  } = createMessageHarness();

  const seededList = await miniappMessageController.list('user-demo-1');
  assert.equal(seededList.data.items.some((item) => item.title === '企业已查看您的简历'), true);
  assert.deepEqual(seededList.data.pagination, {
    page: 1,
    pageSize: 20,
    totalItems: 2,
    totalPages: 1,
    hasMore: false,
  });
  assert.equal((await miniappMessageController.unreadCount('user-demo-1')).data.unreadCount, 2);

  const created = await miniappApplicationService.create({ userId: 'user-apply-ready' }, { jobId: 'job-demo-1' });
  const afterApply = await miniappMessageController.list('user-apply-ready');
  assert.equal(afterApply.data.items[0]?.title, '投递成功');
  assert.equal(afterApply.data.items[0]?.relatedId, created.applicationId);

  await enterpriseApplicationService.markSuitable(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    created.applicationId,
    { remark: '进入面试' },
  );
  let candidateMessages = await miniappMessageController.list('user-apply-ready');
  assert.equal(candidateMessages.data.items.some((item) => item.summary === '企业认为您的简历与岗位较匹配，可能会继续邀约面试。'), true);

  const invited = await enterpriseApplicationService.inviteInterview(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    created.applicationId,
    { interviewTime: '2026-07-10T10:00:00.000Z', interviewMethod: 'online' },
  );
  assert.ok(invited.interview?.interviewId);
  candidateMessages = await miniappMessageController.list('user-apply-ready');
  assert.equal(candidateMessages.data.items.some((item) => item.title === '面试邀请'), true);

  await miniappInterviewController.accept(invited.interview!.interviewId, 'user-apply-ready', { remark: '接受面试' });
  candidateMessages = await miniappMessageController.list('user-apply-ready');
  assert.equal(candidateMessages.data.items.some((item) => item.title === '投递成功'), true);

  await enterpriseInterviewController.markPassed(
    invited.interview!.interviewId,
    'company-demo-1',
    'enterprise-account-1',
    { remark: '面试通过' },
  );

  const rejectedSubmission = await miniappDisabilityService.submit(miniappContext('user-message-cert-1'), validCertificationSubmission());
  await adminDisabilityService.review(
    rejectedSubmission.certification.auditTaskId!,
    { accountId: 'admin-message-1' },
    { result: 'rejected', rejectReason: '证件照片不清晰' },
  );
  let certificationMessages = await miniappMessageController.list('user-message-cert-1');
  assert.equal(certificationMessages.data.items.some((item) => item.title === '残疾证审核未通过'), true);

  const approvedSubmission = await miniappDisabilityService.submit(miniappContext('user-message-cert-2'), validCertificationSubmission());
  await adminDisabilityService.review(
    approvedSubmission.certification.auditTaskId!,
    { accountId: 'admin-message-1' },
    { result: 'approved' },
  );
  certificationMessages = await miniappMessageController.list('user-message-cert-2');
  assert.equal(certificationMessages.data.items.some((item) => item.title === '残疾证审核已通过'), true);

  const unreadBefore = await miniappMessageController.unreadCount('user-apply-ready');
  assert.equal(unreadBefore.data.unreadCount >= 1, true);
  const readOne = await miniappMessageController.markRead('user-apply-ready', candidateMessages.data.items[0]!.messageId);
  assert.equal(typeof readOne.data.readAt, 'string');
  const markAll = await miniappMessageController.markAllRead('user-apply-ready');
  assert.equal(markAll.data.updatedCount >= 0, true);
  assert.equal((await miniappMessageController.unreadCount('user-apply-ready')).data.unreadCount, 0);
}

if (process.argv[1]?.endsWith('miniapp-station-messages-contract.test.ts')) {
  void runStationMessageContract().then(() => {
    console.log('miniapp station messages contract passed');
  });
}
