import assert from 'node:assert/strict';
import { ForbiddenException } from '@nestjs/common';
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
import { BadRequestException, NotFoundException } from '@nestjs/common';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import { MaterialAccessPolicyService } from '../src/modules/foundation/files/material-access.policy';
import { createSafeMaterialUrlProvider } from '../src/modules/foundation/files/material-safe-url.provider';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';

import {
  assertModelContains,
  createDomain,
  PrismaReadyReadBoundaryRepository,
  readWorkspaceDirectory,
  readWorkspaceFile,
  RecordingReadRepository,
  RecordingWriteRepository,
} from './support/resume-lead-test-support';
async function runEnterpriseApplicationsContract() {
  const domain = createDomain();
  const service = new EnterpriseApplicationApplicationService(
    domain,
    null,
    new MaterialAccessService(new MaterialAccessPolicyService(), createSafeMaterialUrlProvider()),
  );

  await assert.rejects(
    () => service.list({ companyId: '', accountId: 'enterprise-account-1' }, {}),
    /Enterprise scope is required/,
  );

  const list = await service.list({ companyId: 'company-demo-1', accountId: 'enterprise-account-1' }, { page: 1, pageSize: 10 });
  assert.equal(list.items.length, 3);
  assert.equal(list.pagination.totalItems, 3);
  assert.equal(list.items[0]?.applicationId, 'application-demo-3');
  assert.equal(list.items[0]?.job.title, '运营助理');
  assert.equal(list.items[0]?.resumeSummary.mobileMasked, '138****5678');
  assert.deepEqual(
    list.items[0]?.availableActions.map((action) => [action.action, action.enabled]),
    [
      ['mark_viewed', false],
      ['mark_suitable', true],
      ['mark_not_suitable', true],
      ['cancel', true],
      ['invite_interview', false],
    ],
  );
  assert.equal(JSON.stringify(list.items[0]).includes('13812345678'), false);
  assert.equal(JSON.stringify(list.items[0]).includes('330106199001011234'), false);

  const keyword = await service.list(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    { keyword: '林小暖', page: 1, pageSize: 10 },
  );
  assert.deepEqual(
    keyword.items.map((item) => item.applicationId),
    ['application-demo-3', 'application-demo-1'],
  );

  const candidateName = await service.list(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    { candidateName: '周小益', page: 1, pageSize: 10 },
  );
  assert.deepEqual(
    candidateName.items.map((item) => item.applicationId),
    ['application-demo-2'],
  );

  const filtered = await service.list(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    {
      jobTitle: '客服',
      status: 'submitted',
      resumeExperience: '3-5年',
      resumeEducation: '大专',
      page: 1,
      pageSize: 1,
    },
  );
  assert.equal(filtered.pagination.totalItems, 1);
  assert.equal(filtered.pagination.totalPages, 1);
  assert.equal(filtered.items[0]?.applicationId, 'application-demo-1');

  const detail = await service.getDetail(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-1',
  );
  assert.equal(detail.resumeSnapshot.basicInfo.mobileMasked, '138****5678');
  assert.equal(detail.resumeSnapshot.basicInfo.mobile, '13812345678');
  assert.equal(detail.resumeSnapshot.disabilityInfo.disabilityCertificateNumber, undefined);
  assert.equal(detail.resumeSnapshot.attachments?.length, 1);
  assert.equal(typeof detail.resumeSnapshot.attachments?.[0]?.downloadUrl, 'string');
  assert.equal(detail.statusHistory.length >= 1, true);
  assert.equal(detail.availableActions.find((action) => action.action === 'mark_suitable')?.enabled, true);

  await assert.rejects(
    () => service.getDetail({ companyId: 'company-other', accountId: 'enterprise-account-2' }, 'application-demo-1'),
    (error) => {
      assert.equal(error instanceof ForbiddenException, true);
      assert.equal((error as ForbiddenException).getResponse().error.code, 'AUTH_DATA_SCOPE_DENIED');
      return true;
    },
  );
}

async function runEnterpriseAttachmentDownloadContract() {
  const domain = createDomain();
  const application = domain.getEnterpriseApplication(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-1',
  );
  const leadModel = domain.getAdminLead({ accountId: 'admin-demo-1' }, 'lead-demo-1');
  const readRepository = new RecordingReadRepository({
    application,
    interviewModel: {
      interview: {
        interviewId: 'interview-demo',
        applicationId: application.applicationId,
        status: InterviewStatus.PendingConfirmation,
        statusHistory: [],
        createdAt: '2026-07-01T00:00:00.000Z',
        updatedAt: '2026-07-01T00:00:00.000Z',
      },
      application,
    },
    leadModel,
  });
  const service = new EnterpriseApplicationApplicationService(
    domain,
    readRepository,
    new MaterialAccessService(undefined as never, undefined as never),
  );

  const download = await service.getResumeAttachmentDownloadUrl(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'attachment-demo-1',
  );
  assert.equal(download.attachmentId, 'attachment-demo-1');
  assert.equal(download.downloadUrl, '/api/v1/materials/attachment-demo-1/enterprise');
}

async function runEnterpriseApplicationActionsContract() {
  const domain = createDomain();
  const messageService = new StationMessageService(new StationMessageRepository());
  const service = new EnterpriseApplicationApplicationService(
    domain,
    null,
    undefined,
    new EnterpriseSessionService(),
    messageService,
  );
  const miniappService = new MiniappApplicationApplicationService(domain, messageService);
  const adminService = new AdminApplicationLeadApplicationService(domain);
  const interviewController = new EnterpriseInterviewController(new EnterpriseInterviewApplicationService(domain, messageService));
  const miniappInterviewController = new MiniappInterviewController(new MiniappInterviewApplicationService(domain, messageService));
  const scope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  const viewed = await service.markViewed(scope, 'application-demo-1', { remark: '企业查看简历' });
  assert.equal(viewed.status, ApplicationStatus.Viewed);
  assert.equal(viewed.viewedAt?.length > 0, true);
  assert.equal(viewed.statusHistory.at(-1)?.fromStatus, ApplicationStatus.Submitted);
  assert.equal(viewed.statusHistory.at(-1)?.toStatus, ApplicationStatus.Viewed);
  assert.equal((await messageService.list('user-demo-1')).some((item) => item.title === '企业已查看您的简历'), true);

  const suitable = await service.markSuitable(scope, 'application-demo-1', { remark: '候选人与岗位匹配' });
  assert.equal(suitable.status, ApplicationStatus.SuitablePendingInvite);
  assert.equal(suitable.statusSource, 'enterprise');
  assert.equal(suitable.statusHistory.at(-1)?.fromStatus, ApplicationStatus.Viewed);
  assert.equal(suitable.statusHistory.at(-1)?.toStatus, ApplicationStatus.SuitablePendingInvite);
  assert.equal(suitable.statusHistory.at(-1)?.operatorId, 'enterprise-account-1');
  assert.equal(suitable.availableActions.find((action) => action.action === 'invite_interview')?.enabled, true);
  assert.equal(
    (await service.getDetail(scope, 'application-demo-1')).status,
    ApplicationStatus.SuitablePendingInvite,
  );
  const miniappDetailAfterSuitable = await miniappService.getDetail({ userId: 'user-demo-1' }, 'application-demo-1');
  assert.equal(miniappDetailAfterSuitable.status, ApplicationStatus.SuitablePendingInvite);
  assert.equal(miniappDetailAfterSuitable.statusHistory.at(-1)?.sourceType, 'enterprise');
  const adminDetailAfterSuitable = await adminService.getDetail(
    createRequestContext({
      actor: { actorId: 'admin-demo-1', actorType: 'platform_admin', accountId: 'admin-demo-1' },
      source: 'admin',
    }),
    'lead-demo-1',
  );
  assert.equal(adminDetailAfterSuitable.applicationStatus, ApplicationStatus.SuitablePendingInvite);
  assert.equal(adminDetailAfterSuitable.latestRemark, '候选人与岗位匹配');

  const cancelled = await service.cancel(scope, 'application-demo-1', { reason: '企业取消处理' });
  assert.equal(cancelled.status, ApplicationStatus.Cancelled);
  assert.equal(cancelled.statusHistory.at(-1)?.fromStatus, ApplicationStatus.SuitablePendingInvite);
  assert.equal(cancelled.statusHistory.at(-1)?.toStatus, ApplicationStatus.Cancelled);
  assert.equal(cancelled.availableActions.every((action) => action.enabled === false), true);
  assert.equal((await messageService.list('user-demo-1')).some((item) => item.summary === '企业已取消本次投递处理。'), true);

  const notSuitable = await service.markNotSuitable(scope, 'application-demo-3', { reason: '岗位经验不匹配' });
  assert.equal(notSuitable.status, ApplicationStatus.NotSuitable);
  assert.equal(notSuitable.statusHistory.at(-1)?.fromStatus, ApplicationStatus.Viewed);
  assert.equal(notSuitable.statusHistory.at(-1)?.toStatus, ApplicationStatus.NotSuitable);
  assert.equal(
    notSuitable.availableActions.every((action) => action.enabled === false && typeof action.disabledReason === 'string'),
    true,
  );
  assert.equal((await messageService.list('user-demo-3')).some((item) => item.summary === '企业已反馈本次投递暂不匹配。'), true);

  const legacySuitable = await service.markSuitable(scope, 'application-demo-2', { remark: '旧状态迁移到合适待邀约' });
  assert.equal(legacySuitable.status, ApplicationStatus.SuitablePendingInvite);
  assert.notEqual(legacySuitable.status, ApplicationStatus.ContinueProcessing);

  const invited = await service.inviteInterview(scope, 'application-demo-2', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    remark: '先约线上沟通',
  });
  assert.equal(invited.status, ApplicationStatus.InterviewInvited);
  assert.equal(invited.statusHistory.at(-1)?.toStatus, ApplicationStatus.InterviewInvited);
  assert.equal(invited.interview?.applicationId, 'application-demo-2');
  assert.equal(invited.interview?.status, InterviewStatus.PendingConfirmation);

  await miniappInterviewController.accept(invited.interview?.interviewId as string, 'user-demo-2', { remark: '接受面试' });
  await interviewController.markNotPassed(
    invited.interview?.interviewId as string,
    'company-demo-1',
    'enterprise-account-1',
    { remark: '面试未通过' },
  );

  const detailAfterResult = await service.getDetail(scope, 'application-demo-2');
  assert.equal(detailAfterResult.interviewResultSummary?.status, InterviewStatus.NotPassed);

  let latestInterviewReadCount = 0;
  const listEnterpriseInterviewsRead = domain.listEnterpriseInterviewsRead.bind(domain);
  domain.listEnterpriseInterviewsRead = async (...args) => {
    latestInterviewReadCount += 1;
    return listEnterpriseInterviewsRead(...args);
  };
  const listAfterResult = await service.list(scope, { page: 1, pageSize: 10 });
  const resultItem = listAfterResult.items.find((item) => item.applicationId === 'application-demo-2');
  assert.equal(listAfterResult.items.length, 3);
  assert.equal(latestInterviewReadCount, 0, 'enterprise application read must not invoke the interview pagination seam');
  assert.equal(resultItem?.interviewResultSummary?.status, InterviewStatus.NotPassed);

  await assert.rejects(
    () => service.markSuitable(scope, 'application-demo-2', {}),
    /Application action is not available/,
  );
  assert.notEqual(invited.status, ApplicationStatus.ContinueProcessing);
}

export async function runResumeLeadEnterpriseApplicationContract() {
  await runEnterpriseApplicationsContract();
  await runEnterpriseAttachmentDownloadContract();
  await runEnterpriseApplicationActionsContract();
}

if (process.argv[1]?.endsWith('resume-lead-enterprise-application-contract.test.ts')) {
  void runResumeLeadEnterpriseApplicationContract().then(() => {
    console.log('resume lead enterprise application contract passed');
  });
}
