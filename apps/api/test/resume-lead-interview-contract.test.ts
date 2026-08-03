import assert from 'node:assert/strict';
import { AdminInterviewApplicationService } from '../src/modules/apps/admin/interviews/interview.application-service';
import { AdminInterviewController } from '../src/modules/apps/admin/interviews/interview.controller';
import { AdminApplicationLeadApplicationService } from '../src/modules/apps/admin/application-leads/application-lead.application-service';
import { EnterpriseApplicationApplicationService } from '../src/modules/apps/enterprise/applications/application.application-service';
import { EnterpriseInterviewApplicationService } from '../src/modules/apps/enterprise/interviews/interview.application-service';
import { EnterpriseInterviewController } from '../src/modules/apps/enterprise/interviews/interview.controller';
import { MiniappApplicationApplicationService } from '../src/modules/apps/miniapp/applications/application.application-service';
import { MiniappInterviewApplicationService } from '../src/modules/apps/miniapp/interviews/interview.application-service';
import { MiniappInterviewController } from '../src/modules/apps/miniapp/interviews/interview.controller';
import { MiniappResumeApplicationService } from '../src/modules/apps/miniapp/resume/resume.application-service';
import {
  ApplicationInterviewRecord,
  ApplicationLeadRecord,
  ApplicationRecord,
  InterviewReadModel,
} from '../src/modules/domain/applications/resume-lead.contracts';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';
import {
  createResumeLeadPersistenceDiagnostic,
  createResumeLeadReadRepositoryProviderForMode,
  createResumeLeadWriteRepositoryProviderForMode,
} from '../src/modules/domain/applications/resume-lead.persistence';
import {
  applicationLeadReadPrismaInclude,
  applicationLeadReadPrismaOrderBy,
  applicationReadPrismaInclude,
  applicationReadPrismaOrderBy,
  buildAdminApplicationLeadReadDetailWhere,
  buildAdminApplicationLeadReadWhere,
  buildEnterpriseApplicationReadDetailWhere,
  buildEnterpriseApplicationReadWhere,
  buildCandidateInterviewReadDetailWhere,
  buildCandidateInterviewReadWhere,
  buildEnterpriseInterviewReadDetailWhere,
  buildEnterpriseInterviewReadWhere,
  interviewReadPrismaInclude,
  interviewReadPrismaOrderBy,
  mapPrismaApplicationLeadReadRowToReadModel,
  mapPrismaInterviewReadRowToReadModel,
} from '../src/modules/domain/applications/resume-lead.prisma-mapper';
import {
  createResumeLeadReadRepositoryProvider,
  createResumeLeadReadRepositoryProviderFromUnknown,
  createResumeLeadReadPaginationPlan,
  resolveResumeLeadPersistenceMode,
  RESUME_LEAD_PRISMA_READ_REPOSITORY,
  ResumeLeadPrismaReadRepositoryPort,
  ResumeLeadPrismaReadRepository,
} from '../src/modules/domain/applications/resume-lead.prisma-read-repository';
import {
  createResumeLeadWriteRepositoryProvider,
  createResumeLeadWriteRepositoryProviderFromUnknown,
  RESUME_LEAD_PRISMA_WRITE_REPOSITORY,
  ResumeLeadPrismaWriteRepositoryPort,
  ResumeLeadPrismaWriteRepository,
} from '../src/modules/domain/applications/resume-lead.prisma-write-repository';
import { ApplicationStatus, DeliveryLeadStatus, InterviewStatus } from '@nuanyi/shared-kernel';
import { BadRequestException, ForbiddenException } from '@nestjs/common';

import {
  assertModelContains,
  createDomain,
  PrismaReadyReadBoundaryRepository,
  readWorkspaceDirectory,
  readWorkspaceFile,
  RecordingReadRepository,
  RecordingWriteRepository,
} from './support/resume-lead-test-support';

function enterpriseRequest(companyId = 'company-demo-1', accountId = 'enterprise-account-1') {
  return {
    requestContext: createRequestContext({
      source: 'enterprise',
      actor: {
        actorId: accountId,
        actorType: 'enterprise_account',
        accountId,
        companyId,
      },
    }),
  };
}

function miniappRequest(userId = 'user-demo-1') {
  return {
    requestContext: createRequestContext({
      source: 'miniapp',
      actor: {
      actorId: userId,
      actorType: 'miniapp_user',
      accountId: `miniapp-account-${userId}`,
      userId,
      },
    }),
  };
}

function adminRequest(accountId = 'admin-demo-1') {
  return {
    requestContext: createRequestContext({
      source: 'admin',
      actor: {
        actorId: accountId,
        actorType: 'platform_admin',
        accountId,
      },
    }),
  };
}

async function runInterviewStateMachineContract() {
  const domain = createDomain();
  const scope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  await domain.markEnterpriseApplicationViewed(scope, 'application-demo-1', { remark: '进入邀约前置状态' });
  const { interview } = await domain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    interviewLink: 'https://meeting.example.com/domain-contract',
  });

  assert.equal(interview.status, InterviewStatus.PendingConfirmation);
  assert.equal(interview.statusHistory.at(-1)?.toStatus, InterviewStatus.PendingConfirmation);

  const accepted = await domain.transitionInterview(scope, interview.interviewId, {
    status: InterviewStatus.Accepted,
    remark: '求职者接受邀约',
  });
  assert.equal(accepted.status, InterviewStatus.Accepted);
  assert.equal(accepted.statusHistory.at(-1)?.fromStatus, InterviewStatus.PendingConfirmation);
  assert.equal(accepted.statusHistory.at(-1)?.toStatus, InterviewStatus.Accepted);

  const passed = await domain.transitionInterview(scope, interview.interviewId, {
    status: InterviewStatus.Passed,
    remark: '面试通过',
  });
  assert.equal(passed.status, InterviewStatus.Passed);

  const reinvited = await domain.reinviteEnterpriseApplicationInterview(scope, interview.interviewId, {
    interviewTime: '2026-07-08T10:00:00.000Z',
    interviewMethod: 'onsite',
    interviewLocation: '杭州市西湖区暖益路 1 号',
    remark: '发起第二轮面试',
  });
  assert.equal(reinvited.previousInterview.status, InterviewStatus.Passed);
  assert.equal(reinvited.interview.status, InterviewStatus.PendingConfirmation);
  assert.notEqual(reinvited.interview.interviewId, interview.interviewId);

  const createPendingInterview = async () => {
    const nextDomain = createDomain();
    await nextDomain.markEnterpriseApplicationViewed(scope, 'application-demo-1', { remark: '准备面试流转路径' });

    const result = await nextDomain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', { interviewMethod: 'phone' });

    return { nextDomain, pendingInterview: result.interview };
  };

  for (const status of [
    InterviewStatus.Rejected,
    InterviewStatus.Expired,
    InterviewStatus.Cancelled,
    InterviewStatus.NotPassed,
  ]) {
    const { nextDomain, pendingInterview: nextInterview } = await createPendingInterview();

    if (status === InterviewStatus.NotPassed) {
      await nextDomain.transitionInterview(scope, nextInterview.interviewId, { status: InterviewStatus.Accepted });
    }

    const terminal = await nextDomain.transitionInterview(scope, nextInterview.interviewId, { status });
    const nextRound = await nextDomain.reinviteEnterpriseApplicationInterview(scope, terminal.interviewId, { interviewMethod: 'phone' });

    assert.equal(nextRound.previousInterview.status, status);
    assert.equal(nextRound.interview.status, InterviewStatus.PendingConfirmation);
  }

  const rejectedPathDomain = createDomain();
  await rejectedPathDomain.markEnterpriseApplicationViewed(scope, 'application-demo-1', { remark: '准备拒绝路径' });
    const { interview: rejectedInterview } = await rejectedPathDomain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', { interviewMethod: 'phone' });
  const rejected = await rejectedPathDomain.transitionInterview(scope, rejectedInterview.interviewId, {
    status: InterviewStatus.Rejected,
  });
  assert.equal(rejected.status, InterviewStatus.Rejected);

  const expiredPathDomain = createDomain();
  await expiredPathDomain.markEnterpriseApplicationViewed(scope, 'application-demo-1', { remark: '准备超时路径' });
    const { interview: expiredInterview } = await expiredPathDomain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', { interviewMethod: 'phone' });
  const expired = await expiredPathDomain.transitionInterview(scope, expiredInterview.interviewId, {
    status: InterviewStatus.Expired,
  });
  assert.equal(expired.status, InterviewStatus.Expired);

  const cancelledPathDomain = createDomain();
  await cancelledPathDomain.markEnterpriseApplicationViewed(scope, 'application-demo-1', { remark: '准备取消路径' });
    const { interview: cancelledInterview } = await cancelledPathDomain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', { interviewMethod: 'phone' });
  const cancelled = await cancelledPathDomain.transitionInterview(scope, cancelledInterview.interviewId, {
    status: InterviewStatus.Cancelled,
  });
  assert.equal(cancelled.status, InterviewStatus.Cancelled);

  const notPassedPathDomain = createDomain();
  await notPassedPathDomain.markEnterpriseApplicationViewed(scope, 'application-demo-1', { remark: '准备暂未通过路径' });
    const { interview: notPassedInterview } = await notPassedPathDomain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', { interviewMethod: 'phone' });
  await notPassedPathDomain.transitionInterview(scope, notPassedInterview.interviewId, {
    status: InterviewStatus.Accepted,
  });
  const notPassed = await notPassedPathDomain.transitionInterview(scope, notPassedInterview.interviewId, {
    status: InterviewStatus.NotPassed,
  });
  assert.equal(notPassed.status, InterviewStatus.NotPassed);

  await assert.rejects(
    () => domain.reinviteEnterpriseApplicationInterview(scope, reinvited.interview.interviewId, { interviewMethod: 'phone' }),
    /Interview reinvite is not available/,
  );
}

async function runInterviewActionsHttpContract() {
  const domain = createDomain();
  const messageService = new StationMessageService(new StationMessageRepository());
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(
    domain,
    null,
    undefined,
    undefined,
    messageService,
  );
  const enterpriseInterviewService = new EnterpriseInterviewApplicationService(domain, messageService);
  const enterpriseController = new EnterpriseInterviewController(
    enterpriseInterviewService,
    new EnterpriseSessionService(),
  );
  const miniappInterviewService = new MiniappInterviewApplicationService(domain, messageService);
  const miniappController = new MiniappInterviewController(
    miniappInterviewService,
    new MiniappSessionService(),
  );
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  await enterpriseApplicationService.markViewed(enterpriseScope, 'application-demo-1', { remark: '准备企业邀约' });
  const invited = await enterpriseApplicationService.inviteInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    interviewLink: 'https://meeting.example.com/application-contract',
  });
  const interviewId = invited.interview?.interviewId as string;
  assert.equal(invited.status, ApplicationStatus.InterviewInvited);
  assert.equal(invited.interview?.status, InterviewStatus.PendingConfirmation);
  assert.equal((await messageService.list('user-demo-1')).some((item) => item.title === '面试邀请'), true);

  const accepted = await miniappController.accept(
    interviewId,
    miniappRequest('user-demo-1'),
    { remark: '求职者接受' },
  );
  assert.equal(accepted.success, true);
  assert.equal(accepted.data.interview.status, InterviewStatus.Accepted);
  assert.equal(accepted.data.interview.statusHistory.at(-1)?.sourceType, 'candidate');

  const completed = await enterpriseController.markPassed(
    interviewId,
    enterpriseRequest('company-demo-1', 'enterprise-account-1'),
    { remark: '面试结束' },
  );
  assert.equal(completed.data.interview.status, InterviewStatus.Passed);

  const reinvited = await enterpriseController.reinvite(
    interviewId,
    enterpriseRequest('company-demo-1', 'enterprise-account-1'),
    {
      scheduledAt: '2026-07-08T10:00:00.000Z',
      contactMethod: 'onsite',
      interviewLocation: '杭州暖益会议室',
      remark: '二面',
    },
  );
  assert.equal(reinvited.data.previousInterview.status, InterviewStatus.Passed);
  assert.equal(reinvited.data.interview.status, InterviewStatus.PendingConfirmation);

  await assert.rejects(
    () => enterpriseController.markPassed(reinvited.data.interview.interviewId, enterpriseRequest('company-demo-1', 'enterprise-account-1'), {}),
    BadRequestException,
  );
  await assert.rejects(
    () => enterpriseController.cancel(reinvited.data.interview.interviewId, enterpriseRequest('company-other', 'enterprise-account-2'), {}),
    ForbiddenException,
  );
  await assert.rejects(
    () => miniappController.reject(reinvited.data.interview.interviewId, miniappRequest('user-other'), {}),
    ForbiddenException,
  );
  await assert.rejects(
    () => enterpriseController.reinvite(reinvited.data.interview.interviewId, enterpriseRequest('company-demo-1', 'enterprise-account-1'), {}),
    BadRequestException,
  );

  const rejectDomain = createDomain();
  const rejectMessageService = new StationMessageService(new StationMessageRepository());
  const rejectEnterpriseService = new EnterpriseApplicationApplicationService(
    rejectDomain,
    null,
    undefined,
    undefined,
    rejectMessageService,
  );
  const rejectMiniappController = new MiniappInterviewController(
    new MiniappInterviewApplicationService(rejectDomain, rejectMessageService),
    new MiniappSessionService(),
  );
  await rejectEnterpriseService.markViewed(enterpriseScope, 'application-demo-1', { remark: '准备拒绝邀约' });
  const rejectInvite = await rejectEnterpriseService.inviteInterview(enterpriseScope, 'application-demo-1', { interviewMethod: 'phone' });
  const rejected = await rejectMiniappController.reject(
    rejectInvite.interview?.interviewId as string,
    miniappRequest('user-demo-1'),
    { remark: '求职者拒绝' },
  );
  assert.equal(rejected.data.interview.status, InterviewStatus.Rejected);

  const notPassedDomain = createDomain();
  const notPassedMessageService = new StationMessageService(new StationMessageRepository());
  const notPassedEnterpriseService = new EnterpriseApplicationApplicationService(
    notPassedDomain,
    null,
    undefined,
    undefined,
    notPassedMessageService,
  );
  const notPassedController = new EnterpriseInterviewController(
    new EnterpriseInterviewApplicationService(notPassedDomain, notPassedMessageService),
    new EnterpriseSessionService(),
  );
  await notPassedEnterpriseService.markViewed(enterpriseScope, 'application-demo-1', { remark: '准备暂未通过邀约' });
  const notPassedInvite = await notPassedEnterpriseService.inviteInterview(enterpriseScope, 'application-demo-1', { interviewMethod: 'phone' });
  const notPassedInterviewId = notPassedInvite.interview?.interviewId as string;
  await notPassedDomain.transitionInterview(enterpriseScope, notPassedInterviewId, { status: InterviewStatus.Accepted });
  const notPassed = await notPassedController.markNotPassed(
    notPassedInterviewId,
    enterpriseRequest('company-demo-1', 'enterprise-account-1'),
    { remark: '暂未通过' },
  );
  assert.equal(notPassed.data.interview.status, InterviewStatus.NotPassed);

  const blockedDomain = createDomain();
  const blockedEnterpriseService = new EnterpriseApplicationApplicationService(blockedDomain);
  await blockedEnterpriseService.markNotSuitable(enterpriseScope, 'application-demo-3', { reason: '不匹配' });
  await assert.rejects(
    () => blockedEnterpriseService.inviteInterview(enterpriseScope, 'application-demo-3', {}),
    BadRequestException,
  );
}

async function runInterviewE2ESmokeContract() {
  const domain = createDomain();
  const messageService = new StationMessageService(new StationMessageRepository());
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(domain);
  const enterpriseInterviewController = new EnterpriseInterviewController(
    new EnterpriseInterviewApplicationService(domain, messageService),
    new EnterpriseSessionService(),
  );
  const miniappInterviewController = new MiniappInterviewController(
    new MiniappInterviewApplicationService(domain, messageService),
    new MiniappSessionService(),
  );
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  await enterpriseApplicationService.markViewed(enterpriseScope, 'application-demo-1', { remark: '准备企业邀约' });
  const invited = await enterpriseApplicationService.inviteInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    interviewLink: 'https://meeting.example.com/reinvite-contract',
    remark: '一面邀约',
  });
  const interviewId = invited.interview?.interviewId as string;

  const accepted = await miniappInterviewController.accept(interviewId, miniappRequest('user-demo-1'), { remark: '接受邀约' });
  assert.equal(accepted.data.interview.status, InterviewStatus.Accepted);
  const enterpriseAcceptedDetail = await enterpriseInterviewController.get(
    interviewId,
    enterpriseRequest('company-demo-1', 'enterprise-account-1'),
  );
  assert.equal(enterpriseAcceptedDetail.data.status, InterviewStatus.Accepted);
  assert.equal(enterpriseAcceptedDetail.data.statusHistory.at(-1)?.sourceType, 'candidate');

  const passed = await enterpriseInterviewController.markPassed(
    interviewId,
    enterpriseRequest('company-demo-1', 'enterprise-account-1'),
    { remark: '面试通过' },
  );
  assert.equal(passed.data.interview.status, InterviewStatus.Passed);
  const miniappPassedDetail = await miniappInterviewController.get(interviewId, miniappRequest('user-demo-1'));
  assert.equal(miniappPassedDetail.data.status, InterviewStatus.Passed);
  assert.equal(miniappPassedDetail.data.statusHistory.at(-1)?.sourceType, 'enterprise');

  const rejectedDomain = createDomain();
  const rejectedMessageService = new StationMessageService(new StationMessageRepository());
  const rejectedEnterpriseApplicationService = new EnterpriseApplicationApplicationService(
    rejectedDomain,
    null,
    undefined,
    undefined,
    rejectedMessageService,
  );
  const rejectedEnterpriseInterviewController = new EnterpriseInterviewController(
    new EnterpriseInterviewApplicationService(rejectedDomain, rejectedMessageService),
    new EnterpriseSessionService(),
  );
  const rejectedMiniappInterviewController = new MiniappInterviewController(
    new MiniappInterviewApplicationService(rejectedDomain, rejectedMessageService),
    new MiniappSessionService(),
  );
  await rejectedEnterpriseApplicationService.markViewed(enterpriseScope, 'application-demo-1', { remark: '准备拒绝邀约' });
  const rejectedInvite = await rejectedEnterpriseApplicationService.inviteInterview(
    enterpriseScope,
    'application-demo-1',
    { interviewMethod: 'phone' },
  );
  const rejectedInterviewId = rejectedInvite.interview?.interviewId as string;
  const rejected = await rejectedMiniappInterviewController.reject(rejectedInterviewId, miniappRequest('user-demo-1'), {
    remark: '拒绝邀约',
  });
  assert.equal(rejected.data.interview.status, InterviewStatus.Rejected);
  const enterpriseRejectedDetail = await rejectedEnterpriseInterviewController.get(
    rejectedInterviewId,
    enterpriseRequest('company-demo-1', 'enterprise-account-1'),
  );
  assert.equal(enterpriseRejectedDetail.data.status, InterviewStatus.Rejected);
  const miniappRejectedDetail = await rejectedMiniappInterviewController.get(rejectedInterviewId, miniappRequest('user-demo-1'));
  assert.equal(miniappRejectedDetail.data.status, InterviewStatus.Rejected);

  const notPassedDomain = createDomain();
  const notPassedMessageService = new StationMessageService(new StationMessageRepository());
  const notPassedEnterpriseApplicationService = new EnterpriseApplicationApplicationService(notPassedDomain);
  const notPassedEnterpriseInterviewController = new EnterpriseInterviewController(
    new EnterpriseInterviewApplicationService(notPassedDomain, notPassedMessageService),
    new EnterpriseSessionService(),
  );
  const notPassedMiniappInterviewController = new MiniappInterviewController(
    new MiniappInterviewApplicationService(notPassedDomain, notPassedMessageService),
    new MiniappSessionService(),
  );
  await notPassedEnterpriseApplicationService.markViewed(enterpriseScope, 'application-demo-1', { remark: '准备暂未通过邀约' });
  const notPassedInvite = await notPassedEnterpriseApplicationService.inviteInterview(
    enterpriseScope,
    'application-demo-1',
    { interviewMethod: 'phone' },
  );
  const notPassedInterviewId = notPassedInvite.interview?.interviewId as string;
  await notPassedMiniappInterviewController.accept(notPassedInterviewId, miniappRequest('user-demo-1'), { remark: '接受后未通过' });
  const notPassedResult = await notPassedEnterpriseInterviewController.markNotPassed(
    notPassedInterviewId,
    enterpriseRequest('company-demo-1', 'enterprise-account-1'),
    { remark: '面试未通过' },
  );
  assert.equal(notPassedResult.data.interview.status, InterviewStatus.NotPassed);
  const miniappNotPassedDetail = await notPassedMiniappInterviewController.get(notPassedInterviewId, miniappRequest('user-demo-1'));
  assert.equal(miniappNotPassedDetail.data.status, InterviewStatus.NotPassed);
}

async function runInterviewReadHttpContract() {
  const domain = createDomain();
  const messageService = new StationMessageService(new StationMessageRepository());
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(
    domain,
    null,
    undefined,
    undefined,
    messageService,
  );
  const enterpriseInterviewService = new EnterpriseInterviewApplicationService(domain, messageService);
  const enterpriseController = new EnterpriseInterviewController(
    enterpriseInterviewService,
    new EnterpriseSessionService(),
  );
  const miniappInterviewService = new MiniappInterviewApplicationService(domain, messageService);
  const miniappController = new MiniappInterviewController(
    miniappInterviewService,
    new MiniappSessionService(),
  );
  const adminController = new AdminInterviewController(new AdminInterviewApplicationService(domain));
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  await enterpriseApplicationService.markViewed(enterpriseScope, 'application-demo-1', { remark: '准备企业邀约' });
  const invited = await enterpriseApplicationService.inviteInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    interviewLink: 'https://meeting.example.com/blocked-contract',
    interviewLink: 'https://meeting.example.com/nuanyi',
    contactName: '王 HR',
    contactMobile: '13800001111',
    remark: '线上初面',
  });
  const interviewId = invited.interview?.interviewId as string;

  const enterpriseList = await enterpriseController.list(
    enterpriseRequest('company-demo-1', 'enterprise-account-1'),
    { status: InterviewStatus.PendingConfirmation, keyword: '林小暖', page: 1, pageSize: 10 },
  );
  assert.equal(enterpriseList.success, true);
  assert.equal(enterpriseList.data.pagination.totalItems, 1);
  assert.equal(enterpriseList.data.items[0]?.interviewId, interviewId);
  assert.equal(enterpriseList.data.items[0]?.status, InterviewStatus.PendingConfirmation);
  assert.equal(enterpriseList.data.items[0]?.job.title, '客服专员');
  assert.equal(enterpriseList.data.items[0]?.company.companyName, '暖益科技有限公司');
  assert.equal(enterpriseList.data.items[0]?.candidate.name, '林小暖');
  assert.equal(enterpriseList.data.items[0]?.candidate.mobileMasked, '138****5678');
  assert.equal(JSON.stringify(enterpriseList.data.items[0]).includes('13812345678'), false);

  const enterpriseDetail = await enterpriseController.get(
    interviewId,
    enterpriseRequest('company-demo-1', 'enterprise-account-1'),
  );
  assert.equal(enterpriseDetail.data.interviewId, interviewId);
  assert.equal(enterpriseDetail.data.applicationId, 'application-demo-1');
  assert.equal(enterpriseDetail.data.statusHistory.at(-1)?.toStatus, InterviewStatus.PendingConfirmation);
  assert.equal(enterpriseDetail.data.interviewTime, '2026-07-04T10:00:00.000Z');
  assert.equal(enterpriseDetail.data.interviewMethod, 'online');
  assert.equal(enterpriseDetail.data.interviewLink, 'https://meeting.example.com/nuanyi');
  assert.equal(enterpriseDetail.data.contactName, '王 HR');
  assert.equal(enterpriseDetail.data.contactMobile, '13800001111');
  assert.equal(enterpriseDetail.data.resumeSnapshot?.basicInfo.mobileMasked, '138****5678');
  assert.equal(JSON.stringify(enterpriseDetail.data).includes('330106199001011234'), false);

  const miniappList = await miniappController.list(
    miniappRequest('user-demo-1'),
    { page: 1, pageSize: 10 },
  );
  assert.equal(miniappList.data.pagination.totalItems, 1);
  assert.equal(miniappList.data.items[0]?.interviewId, interviewId);
  assert.equal(miniappList.data.items[0]?.company.companyName, '暖益科技有限公司');
  assert.equal(miniappList.data.items[0]?.job.title, '客服专员');

  const miniappDetail = await miniappController.get(interviewId, miniappRequest('user-demo-1'));
  assert.equal(miniappDetail.data.interviewId, interviewId);
  assert.equal(miniappDetail.data.applicationId, 'application-demo-1');
  assert.equal(miniappDetail.data.status, InterviewStatus.PendingConfirmation);
  assert.equal(miniappDetail.data.company.companyName, '暖益科技有限公司');

  const adminPendingList = await adminController.list(adminRequest('admin-demo-1'), {
    status: InterviewStatus.PendingConfirmation,
    page: 1,
    pageSize: 10,
  });
  assert.equal(adminPendingList.data.items[0]?.interviewId, interviewId);

  await miniappController.accept(interviewId, miniappRequest('user-demo-1'), { remark: '接受邀约' });
  const enterpriseAcceptedDetail = await enterpriseController.get(interviewId, enterpriseRequest('company-demo-1', 'enterprise-account-1'));
  assert.equal(enterpriseAcceptedDetail.data.status, InterviewStatus.Accepted);
  assert.equal(enterpriseAcceptedDetail.data.statusHistory.at(-1)?.sourceType, 'candidate');
  const adminAcceptedDetail = await adminController.get(interviewId, adminRequest('admin-demo-1'));
  assert.equal(adminAcceptedDetail.data.status, InterviewStatus.Accepted);
  assert.equal(adminAcceptedDetail.data.statusHistory.at(-1)?.sourceType, 'candidate');
  const miniappAcceptedDetail = await miniappController.get(interviewId, miniappRequest('user-demo-1'));
  assert.equal(miniappAcceptedDetail.data.status, InterviewStatus.Accepted);

  await assert.rejects(
    () => enterpriseController.list(enterpriseRequest('company-demo-1', 'enterprise-account-1'), { status: 'no_show' }),
    BadRequestException,
  );
  await assert.rejects(
    () => miniappController.list(miniappRequest('user-demo-1'), { status: 'no_show' }),
    BadRequestException,
  );
  await assert.rejects(
    () => enterpriseController.get(interviewId, enterpriseRequest('company-other', 'enterprise-account-2')),
    ForbiddenException,
  );
  await assert.rejects(
    () => miniappController.get(interviewId, miniappRequest('user-other')),
    ForbiddenException,
  );
}

async function runInterviewPersistenceBoundaryContract() {
  const repository = new PrismaReadyReadBoundaryRepository();
  const domain = new ResumeLeadDomainService(repository);
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(domain);
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  await enterpriseApplicationService.markViewed(enterpriseScope, 'application-demo-1', { remark: '准备企业邀约' });
  const invited = await enterpriseApplicationService.inviteInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    interviewLink: 'https://meeting.example.com/persistence-contract',
  });

  const enterprisePage = domain.listEnterpriseInterviews(enterpriseScope, {
    status: InterviewStatus.PendingConfirmation,
    page: 1,
    pageSize: 10,
  });
  assert.equal(enterprisePage.items[0]?.interview.interviewId, invited.interview?.interviewId);

  const rejectedPathDomain = createDomain();
  await rejectedPathDomain.markEnterpriseApplicationViewed(enterpriseScope, 'application-demo-1', { remark: '准备异常组读取' });
  const { interview: rejectedInterview } = await rejectedPathDomain.inviteEnterpriseApplicationInterview(enterpriseScope, 'application-demo-1', { interviewMethod: 'phone' });
  await rejectedPathDomain.transitionInterview(enterpriseScope, rejectedInterview.interviewId, {
    status: InterviewStatus.Rejected,
  });
  const exceptionPage = rejectedPathDomain.listEnterpriseInterviews(enterpriseScope, {
    statusGroup: 'exception',
    page: 1,
    pageSize: 10,
  });
  assert.equal(exceptionPage.items[0]?.interview.status, InterviewStatus.Rejected);
  assert.equal(exceptionPage.statusCounts.exception >= 1, true);

  const miniappPage = domain.listCandidateInterviews({ userId: 'user-demo-1' }, { page: 1, pageSize: 10 });
  assert.equal(miniappPage.items[0]?.application.userId, 'user-demo-1');
}

export async function runResumeLeadInterviewContract() {
  await runInterviewStateMachineContract();
  await runInterviewActionsHttpContract();
  await runInterviewE2ESmokeContract();
  await runInterviewReadHttpContract();
  await runInterviewPersistenceBoundaryContract();
}

if (process.argv[1]?.endsWith('resume-lead-interview-contract.test.ts')) {
  void runResumeLeadInterviewContract().then(() => {
    console.log('resume lead interview contract passed');
  });
}
