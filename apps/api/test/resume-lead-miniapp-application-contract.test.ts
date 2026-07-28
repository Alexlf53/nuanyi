import assert from 'node:assert/strict';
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
import {
  ApplicationStatus,
  DeliveryLeadStatus,
  InterviewStatus,
} from '@nuanyi/shared-kernel';
import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';

import {
  assertModelContains,
  createDomain,
  PrismaReadyReadBoundaryRepository,
  readWorkspaceDirectory,
  readWorkspaceFile,
  RecordingReadRepository,
  RecordingWriteRepository,
} from './support/resume-lead-test-support';
import { assertSerializedExcludes } from './support/source-test-support';
function runMiniappResumeContract() {
  const service = new MiniappResumeApplicationService(createDomain());

  const current = service.getCurrent({ userId: 'user-demo-1' });
  assert.equal(current.resumeId, 'resume-demo-1');
  assert.equal(current.basicInfo.name, '林小暖');
  assert.equal(current.basicInfo.mobile, '13812345678');
  assert.equal(current.disabilityInfo.disabilityCertificateNumber, undefined);
  assert.deepEqual(current.missingRequiredFields, [
    'workExperienceOrEducation',
  ]);
  assert.deepEqual(current.completion.missingItems, [
    'workExperienceOrEducation',
  ]);
  assert.equal(current.attachments[0]?.storageUrl, undefined);

  const updated = service.saveCurrent(
    { userId: 'user-demo-1' },
    {
      basicInfo: { name: '林小暖', mobile: '13812345678' },
      jobExpectations: [
        {
          expectationId: 'expectation-updated',
          title: '客服',
          cities: ['杭州市'],
        },
      ],
      educationExperiences: [
        {
          school: '杭州职业技术学院',
          degree: '大专',
          major: '电子商务',
          startMonth: '2020-09',
          endMonth: '2023-06',
        },
      ],
    },
  );

  assert.equal(updated.completenessScore, 100);
  assert.deepEqual(updated.missingRequiredFields, []);
  assert.equal(updated.completion.score, 100);
  assert.deepEqual(updated.completion.missingItems, []);

  const partial = service.saveCurrent(
    { userId: 'user-new-query' },
    {
      basicInfo: { name: '许新暖', mobile: '13900001111' },
      jobExpectations: [
        {
          expectationId: 'expectation-partial',
          title: '运营',
          cities: ['宁波市'],
        },
      ],
    },
  );
  assert.deepEqual(partial.completion.missingItems, [
    'workExperienceOrEducation',
  ]);
}

async function runMiniappApplicationCreateContract() {
  const domain = createDomain();
  const messageRepository = new StationMessageRepository();
  const messageService = new StationMessageService(messageRepository);
  const applicationService = new MiniappApplicationApplicationService(
    domain,
    messageService,
  );
  const enterpriseService = new EnterpriseApplicationApplicationService(domain);
  const adminService = new AdminApplicationLeadApplicationService(domain);
  const assertSafePrecheckShape = (
    value: ReturnType<MiniappApplicationApplicationService['precheck']>,
  ) => {
    assert.deepEqual(
      Object.keys(value).sort(),
      [
        'blockReasons',
        'canApply',
        'companyId',
        'companyName',
        'existingApplicationId',
        'jobId',
        'jobTitle',
        'resumeCompletion',
        'resumeId',
      ].sort(),
    );
  };

  const assertSafeCreateShape = (
    value: Awaited<ReturnType<MiniappApplicationApplicationService['create']>>,
  ) => {
    assert.deepEqual(
      Object.keys(value).sort(),
      [
        'applicationId',
        'company',
        'job',
        'leadId',
        'leadStatus',
        'resumeSnapshot',
        'status',
        'submittedAt',
      ].sort(),
    );
  };

  const assertNoEngineeringLeak = (value: unknown, label: string) =>
    assertSerializedExcludes(
      value,
      ['debug', 'mock', 'fallback', 'token', 'dto'],
      label,
    );
  const assertCreateErrorShape = async (
    action: Promise<unknown>,
    expected: {
      exception:
        | typeof BadRequestException
        | typeof NotFoundException
        | typeof ConflictException;
      status: number;
      code: string;
      message: string;
    },
  ) => {
    await assert.rejects(
      () => action,
      (error: unknown) => {
        assert.equal(error instanceof expected.exception, true);
        assert.equal(
          (error as { getStatus?: () => number }).getStatus?.(),
          expected.status,
        );
        assert.deepEqual(
          (error as { getResponse?: () => unknown }).getResponse?.(),
          {
            success: false,
            error: {
              code: expected.code,
              message: expected.message,
            },
          },
        );
        assertSerializedExcludes(
          error,
          ['debug', 'mock', 'fallback', 'token', 'dto', 'statuscode'],
          'miniapp application create error',
        );

        return true;
      },
    );
  };

  const missingJobIdPrecheck = () =>
    applicationService.precheck(
      { userId: 'user-apply-ready' },
      { jobId: '   ' },
    );
  assert.throws(missingJobIdPrecheck, (error: unknown) => {
    assert.equal(error instanceof BadRequestException, true);
    assert.equal((error as { getStatus?: () => number }).getStatus?.(), 400);
    assert.deepEqual(
      (error as { getResponse?: () => unknown }).getResponse?.(),
      {
        success: false,
        error: {
          code: 'MINIAPP_APPLICATION_JOB_ID_REQUIRED',
          message: '职位标识不能为空',
        },
      },
    );
    assertSerializedExcludes(
      error,
      ['debug', 'mock', 'fallback', 'token', 'dto', 'statuscode'],
      'miniapp application precheck error',
    );

    return true;
  });
  await assertCreateErrorShape(
    applicationService.create({ userId: 'user-apply-ready' }, { jobId: '   ' }),
    {
      exception: BadRequestException,
      status: 400,
      code: 'MINIAPP_APPLICATION_JOB_ID_REQUIRED',
      message: '职位标识不能为空',
    },
  );

  const incompletePrecheck = applicationService.precheck(
    { userId: 'user-new-query' },
    { jobId: 'job-demo-1' },
  );
  assertSafePrecheckShape(incompletePrecheck);
  assertNoEngineeringLeak(incompletePrecheck, 'miniapp application precheck');
  assert.equal(incompletePrecheck.canApply, false);
  assert.deepEqual(incompletePrecheck.blockReasons, [
    'realname_required',
    'disability_certification_required',
    'resume_incomplete',
  ]);
  assert.deepEqual(incompletePrecheck.resumeCompletion.missingItems, [
    'name',
    'mobile',
    'jobExpectations',
    'workCity',
    'disabilityInfo',
    'workExperienceOrEducation',
  ]);

  const missingJobPrecheck = applicationService.precheck(
    { userId: 'user-apply-ready' },
    { jobId: 'missing-job' },
  );
  assertSafePrecheckShape(missingJobPrecheck);
  assertNoEngineeringLeak(missingJobPrecheck, 'miniapp application precheck');
  assert.equal(missingJobPrecheck.canApply, false);
  assert.deepEqual(missingJobPrecheck.blockReasons, ['job_not_found']);
  await assertCreateErrorShape(
    applicationService.create(
      { userId: 'user-apply-ready' },
      { jobId: 'missing-job' },
    ),
    {
      exception: NotFoundException,
      status: 404,
      code: 'MINIAPP_APPLICATION_JOB_NOT_FOUND',
      message: '职位不存在',
    },
  );

  const offlineJobPrecheck = applicationService.precheck(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-offline' },
  );
  assertSafePrecheckShape(offlineJobPrecheck);
  assertNoEngineeringLeak(offlineJobPrecheck, 'miniapp application precheck');
  assert.equal(offlineJobPrecheck.canApply, false);
  assert.deepEqual(offlineJobPrecheck.blockReasons, ['job_not_published']);
  await assertCreateErrorShape(
    applicationService.create(
      { userId: 'user-apply-ready' },
      { jobId: 'job-demo-offline' },
    ),
    {
      exception: ConflictException,
      status: 409,
      code: 'MINIAPP_APPLICATION_JOB_NOT_PUBLISHED',
      message: '职位尚未开放投递',
    },
  );

  const realnameRequiredPrecheck = applicationService.precheck(
    { userId: 'user-realname-required' },
    { jobId: 'job-demo-1' },
  );
  assertSafePrecheckShape(realnameRequiredPrecheck);
  assert.equal(realnameRequiredPrecheck.canApply, false);
  assert.deepEqual(realnameRequiredPrecheck.blockReasons, [
    'realname_required',
  ]);
  await assertCreateErrorShape(
    applicationService.create(
      { userId: 'user-realname-required' },
      { jobId: 'job-demo-1' },
    ),
    {
      exception: BadRequestException,
      status: 400,
      code: 'MINIAPP_APPLICATION_REALNAME_REQUIRED',
      message: '请先完成实名认证后再投递',
    },
  );

  const disabilityRequiredPrecheck = applicationService.precheck(
    { userId: 'user-disability-required' },
    { jobId: 'job-demo-1' },
  );
  assertSafePrecheckShape(disabilityRequiredPrecheck);
  assert.equal(disabilityRequiredPrecheck.canApply, false);
  assert.deepEqual(disabilityRequiredPrecheck.blockReasons, [
    'disability_certification_required',
  ]);
  await assertCreateErrorShape(
    applicationService.create(
      { userId: 'user-disability-required' },
      { jobId: 'job-demo-1' },
    ),
    {
      exception: BadRequestException,
      status: 400,
      code: 'MINIAPP_APPLICATION_DISABILITY_CERTIFICATION_REQUIRED',
      message: '请先完成残疾人认证后再投递',
    },
  );

  const precheck = applicationService.precheck(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-1' },
  );
  assertSafePrecheckShape(precheck);
  assertNoEngineeringLeak(precheck, 'miniapp application precheck');
  assert.equal(precheck.canApply, true);
  assert.equal(precheck.jobId, 'job-demo-1');
  assert.equal(precheck.jobTitle, '客服专员');
  assert.equal(precheck.companyId, 'company-demo-1');
  assert.equal(precheck.companyName, '暖益科技有限公司');
  assert.equal(precheck.resumeCompletion.score, 100);
  assert.deepEqual(precheck.blockReasons, []);

  const created = await applicationService.create(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-1' },
  );
  assertSafeCreateShape(created);
  assertNoEngineeringLeak(created, 'miniapp application create');
  assert.match(created.applicationId, /^application-/);
  assert.match(created.leadId, /^lead-/);
  assert.match(created.submittedAt, /^\d{4}-\d{2}-\d{2}T/);
  assert.equal(created.status, 'submitted');
  assert.equal(created.leadStatus, 'pending_assignment');
  assert.equal(created.job.jobId, 'job-demo-1');
  assert.equal(created.job.title, '客服专员');
  assert.equal(created.job.salaryMin, 5000);
  assert.equal(created.company.companyId, 'company-demo-1');
  assert.equal(created.company.companyName, '暖益科技有限公司');
  assert.equal(
    created.resumeSnapshot.resumeSnapshotId,
    `resume-snapshot-${created.applicationId}`,
  );
  assert.equal(created.resumeSnapshot.resumeId, 'resume-apply-ready');
  assert.equal(created.resumeSnapshot.completion.score, 100);
  assert.deepEqual(created.resumeSnapshot.completion.missingItems, []);
  assert.equal(created.job.jobId, precheck.jobId);
  assert.equal(created.job.title, precheck.jobTitle);
  assert.equal(created.company.companyId, precheck.companyId);
  assert.equal(created.company.companyName, precheck.companyName);
  const persistedApplication = domain.getCandidateApplication(
    { userId: 'user-apply-ready' },
    created.applicationId,
  );
  assert.equal(
    persistedApplication.resumeSnapshotId,
    created.resumeSnapshot.resumeSnapshotId,
  );
  assert.equal(persistedApplication.statusHistory.length, 1);
  assert.equal(
    persistedApplication.statusHistory[0]?.toStatus,
    ApplicationStatus.Submitted,
  );
  assert.equal(
    domain.getAdminLead({ accountId: 'admin-demo-1' }, created.leadId).lead
      .applicationId,
    created.applicationId,
  );
  const deliveryMessage = messageRepository
    .list('user-apply-ready')
    .find((item) => item.relatedId === created.applicationId);
  assert.equal(deliveryMessage?.type, 'delivery_progress');
  assert.equal(deliveryMessage?.title, '投递成功');

  const duplicatePrecheck = applicationService.precheck(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-1' },
  );
  assertSafePrecheckShape(duplicatePrecheck);
  assertNoEngineeringLeak(duplicatePrecheck, 'miniapp application precheck');
  assert.equal(duplicatePrecheck.canApply, false);
  assert.deepEqual(duplicatePrecheck.blockReasons, ['duplicate_application']);
  assert.equal(duplicatePrecheck.existingApplicationId, created.applicationId);
  assert.equal(duplicatePrecheck.jobId, created.job.jobId);
  assert.equal(duplicatePrecheck.jobTitle, created.job.title);
  assert.equal(duplicatePrecheck.companyId, created.company.companyId);
  assert.equal(duplicatePrecheck.companyName, created.company.companyName);
  await assertCreateErrorShape(
    applicationService.create(
      { userId: 'user-apply-ready' },
      { jobId: 'job-demo-1' },
    ),
    {
      exception: ConflictException,
      status: 409,
      code: 'MINIAPP_APPLICATION_DUPLICATE',
      message: '请勿重复投递同一职位',
    },
  );

  const failingDomain = createDomain();
  const failingMessageService = new StationMessageService({
    list: async () => [],
    unreadCount: () => 0,
    markRead: () => {
      throw new Error('not used');
    },
    markAllRead: () => 0,
    add: () => {
      throw new Error('station message write failed');
    },
  });
  const failingApplicationService = new MiniappApplicationApplicationService(
    failingDomain,
    failingMessageService,
  );
  await assert.rejects(
    () =>
      failingApplicationService.create(
        { userId: 'user-apply-ready' },
        { jobId: 'job-demo-1' },
      ),
    /station message write failed/,
  );
  assert.equal(
    failingDomain.listCandidateApplications({ userId: 'user-apply-ready' })
      .length,
    0,
  );
  assert.equal(
    failingDomain
      .listAdminLeads({ accountId: 'admin-demo-1' }, {})
      .items.some((item) => item.userId === 'user-apply-ready'),
    false,
  );

  const miniappList = applicationService.list(
    { userId: 'user-apply-ready' },
    { page: '1', pageSize: '10' },
  );
  assert.equal(miniappList.pagination.totalItems, 1);
  assert.equal(miniappList.items[0]?.applicationId, created.applicationId);
  assert.equal(miniappList.items[0]?.job.jobId, created.job.jobId);
  assert.equal(miniappList.items[0]?.job.title, created.job.title);
  assert.equal(miniappList.items[0]?.job.salaryMin, created.job.salaryMin);
  assert.equal(
    miniappList.items[0]?.company.companyId,
    created.company.companyId,
  );
  assert.equal(
    miniappList.items[0]?.company.companyName,
    created.company.companyName,
  );
  assert.equal(
    miniappList.items[0]?.resumeSnapshot.resumeSnapshotId,
    created.resumeSnapshot.resumeSnapshotId,
  );
  assert.equal(
    miniappList.items[0]?.resumeSnapshot.resumeId,
    created.resumeSnapshot.resumeId,
  );
  assert.equal(
    miniappList.items[0]?.resumeSnapshot.completion.score,
    created.resumeSnapshot.completion.score,
  );

  const miniappDetail = applicationService.getDetail(
    { userId: 'user-apply-ready' },
    created.applicationId,
  );
  assert.equal(miniappDetail.applicationId, created.applicationId);
  assert.equal(miniappDetail.job.jobId, created.job.jobId);
  assert.equal(miniappDetail.job.title, created.job.title);
  assert.equal(miniappDetail.job.salaryMin, created.job.salaryMin);
  assert.equal(miniappDetail.company.companyId, created.company.companyId);
  assert.equal(miniappDetail.company.companyName, created.company.companyName);
  assert.equal(
    miniappDetail.resumeSnapshot.resumeSnapshotId,
    created.resumeSnapshot.resumeSnapshotId,
  );
  assert.equal(
    miniappDetail.resumeSnapshot.resumeId,
    created.resumeSnapshot.resumeId,
  );
  assert.equal(miniappDetail.statusHistory.length >= 1, true);

  assert.throws(
    () =>
      applicationService.getDetail(
        { userId: 'user-demo-1' },
        created.applicationId,
      ),
    (error: unknown) => {
      assert.equal(error instanceof NotFoundException, true);
      assert.equal((error as { getStatus?: () => number }).getStatus?.(), 404);
      return true;
    },
  );

  const enterpriseList = await enterpriseService.list(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    { candidateName: '许新暖', page: 1, pageSize: 10 },
  );
  assert.equal(enterpriseList.pagination.totalItems, 1);
  assert.equal(enterpriseList.items[0]?.applicationId, created.applicationId);
  assert.equal(
    enterpriseList.items[0]?.resumeSummary.mobileMasked,
    '139****1111',
  );
  assert.equal(
    JSON.stringify(enterpriseList.items[0]).includes('13900001111'),
    false,
  );

  const adminList = await adminService.list(
    { accountId: 'admin-demo-1' },
    {
      candidateNameOrMobile: '13900001111',
      status: 'pending_assignment',
      page: 1,
      pageSize: 10,
    },
  );
  assert.equal(adminList.pagination.totalItems, 1);
  assert.equal(adminList.items[0]?.leadId, created.leadId);
  assert.equal(adminList.items[0]?.applicationStatus, 'submitted');
  assert.equal(adminList.items[0]?.leadStatus, 'pending_assignment');
  assert.equal(adminList.items[0]?.source, 'candidate_apply');
  assert.equal(typeof adminList.items[0]?.statusStartedAt, 'string');
  assert.equal(adminList.items[0]?.statusDurationDays, 0);
  assert.equal(
    JSON.stringify(adminList.items[0]).includes('13900001111'),
    false,
  );

  const enterpriseInterviewController = new EnterpriseInterviewController(
    new EnterpriseInterviewApplicationService(domain, messageService),
  );
  const miniappInterviewController = new MiniappInterviewController(
    new MiniappInterviewApplicationService(domain, messageService),
  );
  await enterpriseService.markSuitable(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    created.applicationId,
    { remark: '投递主链进入面试' },
  );
  const invited = await enterpriseService.inviteInterview(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    created.applicationId,
    { interviewTime: '2026-07-09T10:00:00.000Z', interviewMethod: 'online' },
  );
  const interviewId = invited.interview?.interviewId as string;
  const invitedApplicationDetail = applicationService.getDetail(
    { userId: 'user-apply-ready' },
    created.applicationId,
  );
  assert.equal(
    invitedApplicationDetail.status,
    ApplicationStatus.InterviewInvited,
  );

  const accepted = await miniappInterviewController.accept(
    interviewId,
    'user-apply-ready',
    { remark: '接受邀约' },
  );
  assert.equal(
    accepted.data.interview.status,
    InterviewStatus.PendingInterview,
  );

  const enterpriseInterviewDetail = await enterpriseInterviewController.get(
    interviewId,
    'company-demo-1',
    'enterprise-account-1',
  );
  assert.equal(
    enterpriseInterviewDetail.data.status,
    InterviewStatus.PendingInterview,
  );
  assert.equal(
    enterpriseInterviewDetail.data.applicationId,
    created.applicationId,
  );

  const passed = await enterpriseInterviewController.markPassed(
    interviewId,
    'company-demo-1',
    'enterprise-account-1',
    { remark: '面试通过' },
  );
  assert.equal(passed.data.interview.status, InterviewStatus.Passed);

  const miniappInterviewDetail = await miniappInterviewController.get(
    interviewId,
    'user-apply-ready',
  );
  assert.equal(miniappInterviewDetail.data.status, InterviewStatus.Passed);
  assert.equal(
    miniappInterviewDetail.data.applicationId,
    created.applicationId,
  );

  const updatedApplicationDetail = applicationService.getDetail(
    { userId: 'user-apply-ready' },
    created.applicationId,
  );
  assert.equal(
    updatedApplicationDetail.status,
    ApplicationStatus.InterviewInvited,
  );
  assert.equal(
    updatedApplicationDetail.interviewResultSummary?.interviewId,
    interviewId,
  );
  assert.equal(
    updatedApplicationDetail.interviewResultSummary?.status,
    InterviewStatus.Passed,
  );

  const updatedApplicationList = applicationService.list(
    { userId: 'user-apply-ready' },
    { page: '1', pageSize: '10' },
  );
  assert.equal(
    updatedApplicationList.items[0]?.interviewResultSummary?.status,
    InterviewStatus.Passed,
  );
}

export async function runResumeLeadMiniappApplicationContract() {
  runMiniappResumeContract();
  await runMiniappApplicationCreateContract();
}

if (
  process.argv[1]?.endsWith('resume-lead-miniapp-application-contract.test.ts')
) {
  void runResumeLeadMiniappApplicationContract().then(() => {
    console.log('resume lead miniapp/application contract passed');
  });
}
