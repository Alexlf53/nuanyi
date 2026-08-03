import assert from 'node:assert/strict';
import { AdminApplicationLeadApplicationService } from '../src/modules/apps/admin/application-leads/application-lead.application-service';
import { EnterpriseApplicationApplicationService } from '../src/modules/apps/enterprise/applications/application.application-service';
import { EnterpriseInterviewApplicationService } from '../src/modules/apps/enterprise/interviews/interview.application-service';
import { EnterpriseInterviewController } from '../src/modules/apps/enterprise/interviews/interview.controller';
import { MiniappInterviewApplicationService } from '../src/modules/apps/miniapp/interviews/interview.application-service';
import { MiniappInterviewController } from '../src/modules/apps/miniapp/interviews/interview.controller';
import { MiniappApplicationApplicationService } from '../src/modules/apps/miniapp/applications/application.application-service';
import { ResumeLeadDomainService } from '../src/modules/domain/applications/resume-lead.domain-service';
import {
  createResumeLeadPersistenceDiagnostic,
  createResumeLeadReadRepositoryProviderForMode,
  createResumeLeadWriteRepositoryProviderForMode,
} from '../src/modules/domain/applications/resume-lead.persistence';
import {
  applicationLeadReadPrismaInclude,
  applicationLeadReadPrismaOrderBy,
  attachLeadFollowOperatorNames,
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
  ResumeLeadPrismaReadRepository,
} from '../src/modules/domain/applications/resume-lead.prisma-read-repository';
import { ResumeLeadPrismaWriteRepository } from '../src/modules/domain/applications/resume-lead.prisma-write-repository';
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import {
  ApplicationStatus,
  DeliveryLeadStatus,
  InterviewStatus,
  PlatformPermissionCode,
  PlatformRoleCode,
} from '@nuanyi/shared-kernel';
import { NotFoundException } from '@nestjs/common';
import { createRequestContext } from '../src/modules/foundation/auth/request-context';
import { StationMessageService } from '../src/modules/foundation/messages/station-message.service';
import { StationMessageRepository } from '../src/modules/foundation/messages/station-message.repository';

import {
  createDomain,
  RecordingReadRepository,
} from './support/resume-lead-test-support';

function adminContext(accountId = 'admin-demo-1') {
  return createRequestContext({
    source: 'admin',
    actor: { actorId: accountId, actorType: 'platform_admin', accountId },
    roles: [PlatformRoleCode.PlatformAdmin],
    permissions: Object.values(PlatformPermissionCode),
  });
}

async function runPrismaReadWiringContract() {
  const fallbackDomain = createDomain();
  const fallbackEnterpriseApplicationService = new EnterpriseApplicationApplicationService(fallbackDomain);
  const fallbackAdminService = new AdminApplicationLeadApplicationService(fallbackDomain);
  const fallbackEnterpriseInterviewService = new EnterpriseInterviewApplicationService(fallbackDomain);
  const fallbackMiniappInterviewService = new MiniappInterviewApplicationService(fallbackDomain);

  const fallbackApplications = await fallbackEnterpriseApplicationService.list(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    { page: 1, pageSize: 10 },
  );
  assert.equal(fallbackApplications.items[0]?.applicationId, 'application-demo-3');

  const fallbackApplicationDetail = await fallbackEnterpriseApplicationService.getDetail(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    'application-demo-1',
  );
  assert.equal(fallbackApplicationDetail.applicationId, 'application-demo-1');

  const fallbackLeads = await fallbackAdminService.list(adminContext(), { page: 1, pageSize: 10 });
  assert.equal(fallbackLeads.items[0]?.leadId, 'lead-demo-3');

  const fallbackLeadDetail = await fallbackAdminService.getDetail(adminContext(), 'lead-demo-1');
  assert.equal(fallbackLeadDetail.leadId, 'lead-demo-1');

  const fallbackEnterpriseInterviews = await fallbackEnterpriseInterviewService.list(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    { page: 1, pageSize: 10 },
  );
  assert.equal(fallbackEnterpriseInterviews.pagination.totalItems, 0);

  const fallbackMiniappInterviews = await fallbackMiniappInterviewService.list(
    { userId: 'user-demo-1' },
    { page: 1, pageSize: 10 },
  );
  assert.equal(fallbackMiniappInterviews.pagination.totalItems, 0);

  const domain = createDomain();
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };
  await domain.markEnterpriseApplicationViewed(enterpriseScope, 'application-demo-1', { remark: '准备 Prisma read wiring' });
  const { application, interview } = await domain.inviteEnterpriseApplicationInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    interviewLink: 'https://meeting.example.com/read-contract',
  });
  const lead = domain.getAdminLead({ accountId: 'admin-demo-1' }, 'lead-demo-1').lead;
  const readRepository = new RecordingReadRepository({
    application,
    interviewModel: { interview, application },
    leadModel: { lead, application },
  });
  const readDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), readRepository);
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(readDomain);
  const adminService = new AdminApplicationLeadApplicationService(readDomain);
  const enterpriseInterviewController = new EnterpriseInterviewController(
    new EnterpriseInterviewApplicationService(readDomain),
  );
  const miniappInterviewController = new MiniappInterviewController(new MiniappInterviewApplicationService(readDomain));

  const applicationList = await enterpriseApplicationService.list(
    enterpriseScope,
    { status: ApplicationStatus.InterviewInvited, page: 1, pageSize: 10 },
  );
  assert.equal(applicationList.items[0]?.applicationId, application.applicationId);
  assert.deepEqual(readRepository.calls.at(-1), 'listEnterpriseApplicationReadModels:company-demo-1');

  const applicationDetail = await enterpriseApplicationService.getDetail(enterpriseScope, application.applicationId);
  assert.equal(applicationDetail.applicationId, application.applicationId);
  assert.deepEqual(
    readRepository.calls.at(-1),
    `getEnterpriseApplicationReadModel:company-demo-1:${application.applicationId}`,
  );

  const miniappApplications = await readDomain.listCandidateApplicationsRead({ userId: 'user-demo-1' });
  assert.equal(miniappApplications[0]?.applicationId, application.applicationId);
  assert.deepEqual(readRepository.calls.at(-1), 'listCandidateApplicationReadModels:user-demo-1');

  const miniappApplicationDetail = await readDomain.getCandidateApplicationRead(
    { userId: 'user-demo-1' },
    application.applicationId,
  );
  assert.equal(miniappApplicationDetail.applicationId, application.applicationId);
  assert.deepEqual(
    readRepository.calls.at(-1),
    `getCandidateApplicationReadModel:user-demo-1:${application.applicationId}`,
  );

  const secondApplication = { ...application, applicationId: 'application-demo-2' };
  const latestInterview = {
    ...interview,
    interviewId: 'interview-demo-latest',
    status: InterviewStatus.Passed,
    updatedAt: '2026-07-05T10:00:00.000Z',
  };
  const olderInterview = {
    ...interview,
    interviewId: 'interview-demo-older',
    status: InterviewStatus.NotPassed,
    updatedAt: '2026-07-04T10:00:00.000Z',
  };
  const batchReadRepository = new RecordingReadRepository({
    application,
    candidateApplications: [application, secondApplication],
    interviewModel: { interview, application },
    candidateInterviewModels: [
      { interview: latestInterview, application },
      { interview: olderInterview, application },
    ],
    leadModel: { lead, application },
  });
  const miniappApplicationService = new MiniappApplicationApplicationService(
    new ResumeLeadDomainService(new ResumeLeadRepository(), batchReadRepository),
    new StationMessageService(new StationMessageRepository()),
  );
  const miniappApplicationList = await miniappApplicationService.list({ userId: 'user-demo-1' }, { page: '2', pageSize: '1' });
  assert.equal(miniappApplicationList.pagination.totalItems, 2);
  assert.equal(miniappApplicationList.pagination.page, 2);
  assert.equal(miniappApplicationList.pagination.pageSize, 1);
  assert.equal(miniappApplicationList.items.length, 1);
  assert.equal(miniappApplicationList.items[0]?.applicationId, secondApplication.applicationId);
  assert.equal(
    batchReadRepository.calls.filter((call) => call === 'listCandidateInterviewReadModels:user-demo-1').length,
    1,
    'miniapp application list must batch candidate interviews into one read',
  );
  assert.equal(
    batchReadRepository.calls.filter((call) => call === 'listCandidateApplicationReadPage:user-demo-1').length,
    1,
    'miniapp application list must use the paginated candidate application read',
  );

  const enterpriseInterviews = await enterpriseInterviewController.list(
    'company-demo-1',
    'enterprise-account-1',
    { method: 'online', page: 1, pageSize: 10 },
  );
  assert.equal(enterpriseInterviews.data.items[0]?.interviewId, interview.interviewId);
  assert.equal(enterpriseInterviews.data.pagination.totalItems, 1);
  assert.equal(enterpriseInterviews.data.pagination.totalPages, 1);
  assert.deepEqual(readRepository.calls.at(-1), 'listEnterpriseInterviewReadPage:company-demo-1:online');

  const enterpriseInterviewDetail = await enterpriseInterviewController.get(
    interview.interviewId,
    'company-demo-1',
    'enterprise-account-1',
  );
  assert.equal(enterpriseInterviewDetail.data.interviewId, interview.interviewId);
  assert.deepEqual(
    readRepository.calls.at(-1),
    `getEnterpriseInterviewReadModel:company-demo-1:${interview.interviewId}`,
  );

  const miniappInterviews = await miniappInterviewController.list('user-demo-1', { page: 1, pageSize: 10 });
  assert.equal(miniappInterviews.data.items[0]?.interviewId, interview.interviewId);
  assert.deepEqual(readRepository.calls.at(-1), 'listCandidateInterviewReadModels:user-demo-1');

  const miniappInterviewDetail = await miniappInterviewController.get(interview.interviewId, 'user-demo-1');
  assert.equal(miniappInterviewDetail.data.interviewId, interview.interviewId);
  assert.deepEqual(readRepository.calls.at(-1), `getCandidateInterviewReadModel:user-demo-1:${interview.interviewId}`);

  const leadList = await adminService.list(adminContext(), { page: 1, pageSize: 10 });
  assert.equal(leadList.items[0]?.leadId, lead.leadId);
  assert.deepEqual(readRepository.calls.at(-1), 'listAdminLeadReadModels');

  const leadDetail = await adminService.getDetail(adminContext(), lead.leadId);
  assert.equal(leadDetail.leadId, lead.leadId);
  assert.deepEqual(readRepository.calls.at(-1), `getAdminLeadReadModel:${lead.leadId}`);

  await assert.rejects(
    () => enterpriseApplicationService.getDetail(enterpriseScope, 'missing-application'),
    NotFoundException,
  );
  await assert.rejects(
    () => enterpriseInterviewController.get('missing-interview', 'company-demo-1', 'enterprise-account-1'),
    NotFoundException,
  );
  await assert.rejects(
    () => miniappInterviewController.get('missing-interview', 'user-demo-1'),
    NotFoundException,
  );
  await assert.rejects(
    () => adminService.getDetail(adminContext(), 'missing-lead'),
    NotFoundException,
  );
}

function runInterviewPrismaMapperContract() {
  const now = new Date('2026-07-02T10:00:00.000Z');
  const resumeSnapshot = {
    resumeId: 'resume-prisma-1',
    userId: 'user-prisma-1',
    basicInfo: {
      name: '秦小暖',
      mobile: '13700001111',
      gender: '女',
      birthMonth: '1992-03',
      highestEducation: '本科',
      workYears: '3-5年',
    },
    disabilityInfo: {
      disabilityType: '听力残疾',
      disabilityLevel: '三级',
      disabilityAuthStatus: 'approved',
    },
    jobExpectations: [
      {
        expectationId: 'expectation-prisma-1',
        title: '客服专员',
        cities: ['杭州市'],
      },
    ],
    experienceSummary: {
      educationExperiences: [],
      workExperiences: [],
      skills: ['电话沟通'],
    },
    accessibilityTags: ['无障碍办公'],
    attachments: [],
    completenessScore: 100,
    missingRequiredFields: [],
    updatedAt: now.toISOString(),
  };
  const mapped = mapPrismaInterviewReadRowToReadModel({
    id: 'interview-prisma-1',
    applicationId: 'application-prisma-1',
    status: InterviewStatus.PendingConfirmation,
    interviewTime: now,
    interviewMethod: 'online',
    interviewLink: 'https://meeting.example.com/nuanyi',
    contactName: '王 HR',
    contactMobile: '13800001111',
    remark: '线上初面',
    createdAt: now,
    updatedAt: now,
    statusHistory: [
      {
        id: 'interview-history-prisma-1',
        fromStatus: null,
        toStatus: InterviewStatus.PendingConfirmation,
        sourceType: 'enterprise',
        operatorId: 'enterprise-account-1',
        remark: '企业发起面试邀约',
        createdAt: now,
      },
    ],
    application: {
      id: 'application-prisma-1',
      userId: 'user-prisma-1',
      companyId: 'company-prisma-1',
      companyName: '暖益科技有限公司',
      jobId: 'job-prisma-1',
      jobGroupId: 'job-group-prisma-1',
      jobTitle: '客服专员',
      resumeSnapshotId: 'resume-snapshot-prisma-1',
      resumeSnapshot,
      status: ApplicationStatus.InterviewInvited,
      statusSource: 'enterprise',
      sourceOperator: 'enterprise-account-1',
      submittedAt: now,
      viewedAt: null,
      updatedAt: now,
      statusHistory: [
        {
          id: 'application-history-prisma-0',
          fromStatus: null,
          toStatus: ApplicationStatus.Submitted,
          sourceType: 'system',
          operatorId: null,
          remark: '已投递',
          createdAt: new Date(now.getTime() - 120_000),
        },
        {
          id: 'application-history-prisma-0-5',
          fromStatus: ApplicationStatus.Submitted,
          toStatus: ApplicationStatus.Viewed,
          sourceType: 'enterprise',
          operatorId: 'enterprise-account-1',
          remark: '企业已查看',
          createdAt: new Date(now.getTime() - 60_000),
        },
        {
          id: 'application-history-prisma-1',
          fromStatus: ApplicationStatus.Viewed,
          toStatus: ApplicationStatus.InterviewInvited,
          sourceType: 'enterprise',
          operatorId: 'enterprise-account-1',
          remark: '企业发起面试邀约',
          createdAt: now,
        },
      ],
    },
  });

  assert.equal(mapped.interview.interviewId, 'interview-prisma-1');
  assert.equal(mapped.interview.interviewTime, now.toISOString());
  assert.equal(mapped.interview.statusHistory[0]?.historyId, 'interview-history-prisma-1');
  assert.equal(mapped.application.applicationId, 'application-prisma-1');
  assert.equal(mapped.application.resumeSnapshot.basicInfo.name, '秦小暖');
  assert.deepEqual(
    mapped.application.statusHistory.map((item) => item.toStatus),
    [ApplicationStatus.Submitted, ApplicationStatus.Viewed, ApplicationStatus.InterviewInvited],
  );

  assert.deepEqual(interviewReadPrismaInclude, {
    application: {
      include: {
        statusHistory: true,
        interviews: {
          take: 1,
          orderBy: { updatedAt: 'desc' },
          include: { statusHistory: true },
        },
      },
    },
    statusHistory: { orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] },
  });
  assert.deepEqual(interviewReadPrismaOrderBy, { updatedAt: 'desc' });
  assert.deepEqual(buildEnterpriseInterviewReadWhere('company-prisma-1', {}), {
    application: {
      companyId: 'company-prisma-1',
    },
  });
  assert.deepEqual(buildEnterpriseInterviewReadDetailWhere('company-prisma-1', 'interview-prisma-1'), {
    id: 'interview-prisma-1',
    application: {
      companyId: 'company-prisma-1',
    },
  });
  assert.deepEqual(buildEnterpriseInterviewReadWhere('company-prisma-1', { status: InterviewStatus.PendingInterview }), {
    application: {
      companyId: 'company-prisma-1',
    },
    status: InterviewStatus.PendingInterview,
  });
  assert.deepEqual(buildCandidateInterviewReadDetailWhere('user-prisma-1', 'interview-prisma-1'), {
    id: 'interview-prisma-1',
    application: {
      userId: 'user-prisma-1',
    },
  });
  assert.deepEqual(buildCandidateInterviewReadWhere('user-prisma-1', { keyword: '秦小暖' }), {
    application: {
      userId: 'user-prisma-1',
    },
    OR: [
      { id: { contains: '秦小暖', mode: 'insensitive' } },
      { interviewMethod: { contains: '秦小暖', mode: 'insensitive' } },
      { interviewLink: { contains: '秦小暖', mode: 'insensitive' } },
      { contactName: { contains: '秦小暖', mode: 'insensitive' } },
      { contactMobile: { contains: '秦小暖', mode: 'insensitive' } },
      { remark: { contains: '秦小暖', mode: 'insensitive' } },
      {
        application: {
          OR: [
            { id: { contains: '秦小暖', mode: 'insensitive' } },
            { jobTitle: { contains: '秦小暖', mode: 'insensitive' } },
            { companyName: { contains: '秦小暖', mode: 'insensitive' } },
            { resumeSnapshot: { path: ['basicInfo', 'name'], string_contains: '秦小暖' } },
            { resumeSnapshot: { path: ['basicInfo', 'mobile'], string_contains: '秦小暖' } },
          ],
        },
      },
    ],
  });
}

function runPersistenceModeGuardContract() {
  const readClient = {
    application: {
      findMany: async () => [],
      findFirst: async () => null,
      count: async () => 0,
    },
    interview: {
      findMany: async () => [],
      findFirst: async () => null,
      count: async () => 0,
    },
    applicationLead: {
      findMany: async () => [],
      findFirst: async () => null,
      groupBy: async () => [],
    },
    authAccount: {
      findMany: async () => [{ id: 'admin-prisma-1', displayName: '平台客服' }],
    },
  };
  const writeClient = {
    ...readClient,
    application: {
      ...readClient.application,
      create: async () => undefined,
      update: async () => undefined,
    },
    applicationStatusHistory: {
      create: async () => undefined,
    },
    applicationLead: {
      ...readClient.applicationLead,
      create: async () => undefined,
      update: async () => undefined,
      updateMany: async () => undefined,
    },
    applicationLeadFollowRecord: {
      create: async () => undefined,
    },
    interview: {
      ...readClient.interview,
      create: async () => undefined,
      update: async () => undefined,
    },
    interviewStatusHistory: {
      create: async () => undefined,
    },
    $transaction: async <T>(callback: (tx: unknown) => Promise<T>) => callback(writeClient),
  };

  assert.equal(createResumeLeadReadRepositoryProviderForMode(readClient, { DATABASE_URL: 'postgres://demo' }) instanceof ResumeLeadPrismaReadRepository, true);
  assert.equal(createResumeLeadWriteRepositoryProviderForMode(writeClient, { DATABASE_URL: 'postgres://demo' }) instanceof ResumeLeadPrismaWriteRepository, true);
  assert.equal(createResumeLeadReadRepositoryProviderForMode(readClient, {}), null);
  assert.equal(createResumeLeadReadRepositoryProviderForMode(readClient, { NUNYI_API_PERSISTENCE_MODE: 'memory' }), null);
  assert.equal(createResumeLeadWriteRepositoryProviderForMode(writeClient, { NUNYI_API_PERSISTENCE_MODE: 'memory' }), null);
  assert.equal(createResumeLeadReadRepositoryProviderForMode(undefined, {}), null);
  assert.equal(createResumeLeadWriteRepositoryProviderForMode(undefined, {}), null);

  assert.throws(
    () => createResumeLeadReadRepositoryProviderForMode(readClient, { NUNYI_API_PERSISTENCE_MODE: 'prisma' }),
    /DATABASE_URL is required/,
  );
  assert.throws(
    () => createResumeLeadReadRepositoryProviderForMode({ application: readClient.application }, {
      DATABASE_URL: 'postgres://demo',
      NUNYI_API_PERSISTENCE_MODE: 'prisma',
    }),
    /read Prisma delegates are incomplete/,
  );
  assert.throws(
    () => createResumeLeadWriteRepositoryProviderForMode({ application: writeClient.application }, {
      DATABASE_URL: 'postgres://demo',
      NUNYI_API_PERSISTENCE_MODE: 'prisma',
    }),
    /write Prisma delegates are incomplete/,
  );

  assert.deepEqual(createResumeLeadPersistenceDiagnostic({
    env: {},
    readPrisma: readClient,
    writePrisma: writeClient,
  }), {
    mode: 'auto',
    databaseUrlConfigured: false,
    readProvider: 'memory',
    writeProvider: 'memory',
    readFallbackReason: 'DATABASE_URL is not configured',
    writeFallbackReason: 'DATABASE_URL is not configured',
  });
  assert.deepEqual(createResumeLeadPersistenceDiagnostic({
    env: { NUNYI_API_PERSISTENCE_MODE: 'memory', DATABASE_URL: 'postgres://demo' },
    readPrisma: readClient,
    writePrisma: writeClient,
  }), {
    mode: 'memory',
    databaseUrlConfigured: true,
    readProvider: 'memory',
    writeProvider: 'memory',
    readFallbackReason: 'persistence mode forces memory',
    writeFallbackReason: 'persistence mode forces memory',
  });
  assert.deepEqual(createResumeLeadPersistenceDiagnostic({
    env: { NUNYI_API_PERSISTENCE_MODE: 'prisma', DATABASE_URL: 'postgres://demo' },
    readPrisma: readClient,
    writePrisma: writeClient,
  }), {
    mode: 'prisma',
    databaseUrlConfigured: true,
    readProvider: 'prisma',
    writeProvider: 'prisma',
  });
}

async function runInterviewPrismaReadAdapterContract() {
  const now = new Date('2026-07-02T10:00:00.000Z');
  const resumeSnapshot = {
    resumeId: 'resume-prisma-1',
    userId: 'user-prisma-1',
    basicInfo: {
      name: '秦小暖',
      mobile: '13700001111',
      gender: '女',
      birthMonth: '1992-03',
      highestEducation: '本科',
      workYears: '3-5年',
    },
    disabilityInfo: {
      disabilityType: '听力残疾',
      disabilityLevel: '三级',
      disabilityAuthStatus: 'approved',
    },
    jobExpectations: [
      {
        expectationId: 'expectation-prisma-1',
        title: '客服专员',
        cities: ['杭州市'],
      },
    ],
    experienceSummary: {
      educationExperiences: [],
      workExperiences: [],
      skills: ['电话沟通'],
    },
    accessibilityTags: ['无障碍办公'],
    attachments: [],
    completenessScore: 100,
    missingRequiredFields: [],
    updatedAt: now.toISOString(),
  };
  const applicationRow = {
    id: 'application-prisma-1',
    userId: 'user-prisma-1',
    companyId: 'company-prisma-1',
    companyName: '暖益科技有限公司',
    jobId: 'job-prisma-1',
    jobGroupId: 'job-group-prisma-1',
    jobTitle: '客服专员',
    resumeSnapshotId: 'resume-snapshot-prisma-1',
    resumeSnapshot,
    status: ApplicationStatus.InterviewInvited,
    statusSource: 'enterprise' as const,
    sourceOperator: 'enterprise-account-1',
    submittedAt: now,
    viewedAt: null,
    updatedAt: now,
    statusHistory: [
      {
        id: 'application-history-prisma-1',
        fromStatus: ApplicationStatus.Viewed,
        toStatus: ApplicationStatus.InterviewInvited,
        sourceType: 'enterprise' as const,
        operatorId: 'enterprise-account-1',
        remark: '企业发起面试邀约',
        createdAt: now,
      },
    ],
  };
  const secondApplicationRow = {
    ...applicationRow,
    id: 'application-prisma-2',
  };
  const interviewRow = {
    id: 'interview-prisma-1',
    applicationId: 'application-prisma-1',
    status: InterviewStatus.PendingConfirmation,
    interviewTime: now,
    interviewMethod: 'online',
    interviewLink: 'https://meeting.example.com/nuanyi',
    contactName: '王 HR',
    contactMobile: '13800001111',
    remark: '线上初面',
    createdAt: now,
    updatedAt: now,
    statusHistory: [
      {
        id: 'interview-history-prisma-1',
        fromStatus: null,
        toStatus: InterviewStatus.PendingConfirmation,
        sourceType: 'enterprise' as const,
        operatorId: 'enterprise-account-1',
        remark: '企业发起面试邀约',
        createdAt: now,
      },
    ],
    application: applicationRow,
  };
  const leadRow = {
    id: 'lead-prisma-1',
    applicationId: 'application-prisma-1',
    source: 'candidate_apply' as const,
    userId: 'user-prisma-1',
    candidateName: '秦小暖',
    candidateMobileMasked: '137****1111',
    companyId: 'company-prisma-1',
    companyName: '暖益科技有限公司',
    jobId: 'job-prisma-1',
    jobTitle: '客服专员',
    applicationStatus: ApplicationStatus.InterviewInvited,
    leadStatus: DeliveryLeadStatus.PendingAssignment,
    statusStartedAt: now,
    assignedTo: null,
    assignedStaffId: null,
    nextFollowAt: null,
    timeoutType: null,
    priority: 'normal' as const,
    latestRemark: '待平台分配',
    completionReason: null,
    createdAt: now,
    updatedAt: now,
    followRecords: [
      {
        id: 'follow-prisma-1',
        contactTarget: 'candidate' as const,
        contactResult: 'follow_recorded',
        note: '已沟通',
        demandTags: ['稳定就业'],
        nextFollowAt: null,
        operatorId: 'admin-prisma-1',
        createdAt: now,
      },
    ],
    application: applicationRow,
  };
  const calls: Array<{ delegate: string; method: string; args: Record<string, unknown> }> = [];
  const prisma = {
    application: {
      findMany: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'application', method: 'findMany', args });
        if ((args.where as { userId?: string } | undefined)?.userId === 'user-prisma-1') {
          return args.skip === 1 ? [secondApplicationRow] : [];
        }
        return [applicationRow];
      },
      findFirst: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'application', method: 'findFirst', args });
        return args.where && (args.where as { id?: string }).id === 'missing-application' ? null : applicationRow;
      },
      count: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'application', method: 'count', args });
        return (args.where as { userId?: string } | undefined)?.userId === 'user-prisma-1' ? 2 : 1;
      },
    },
    interview: {
      findMany: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'interview', method: 'findMany', args });
        if ((args.where as { interviewMethod?: string } | undefined)?.interviewMethod === 'online') {
          return args.skip === 1 ? [interviewRow] : [];
        }
        return [interviewRow];
      },
      findFirst: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'interview', method: 'findFirst', args });
        return args.where && (args.where as { id?: string }).id === 'missing-interview' ? null : interviewRow;
      },
      count: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'interview', method: 'count', args });
        return (args.where as { interviewMethod?: string } | undefined)?.interviewMethod === 'online' ? 2 : 1;
      },
      groupBy: async () => [],
    },
    applicationLead: {
      findMany: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'applicationLead', method: 'findMany', args });
        return [leadRow];
      },
      findFirst: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'applicationLead', method: 'findFirst', args });
        return args.where && (args.where as { id?: string }).id === 'missing-lead' ? null : leadRow;
      },
      groupBy: async () => [],
    },
    authAccount: {
      findMany: async () => [{ id: 'admin-prisma-1', displayName: '平台客服' }],
    },
  };
  const repository = new ResumeLeadPrismaReadRepository(prisma);

  const candidateApplicationPage = await repository.listCandidateApplicationReadPage('user-prisma-1', {
    page: 2,
    pageSize: 1,
  });
  assert.equal(candidateApplicationPage.total, 2);
  assert.equal(candidateApplicationPage.items[0]?.applicationId, 'application-prisma-2');
  assert.deepEqual(calls[0], {
    delegate: 'application',
    method: 'findMany',
    args: {
      where: { userId: 'user-prisma-1' },
      include: applicationReadPrismaInclude,
      orderBy: applicationReadPrismaOrderBy,
      skip: 1,
      take: 1,
    },
  });
  assert.deepEqual(calls[1], {
    delegate: 'application',
    method: 'count',
    args: {
      where: { userId: 'user-prisma-1' },
    },
  });
  const emptyCandidateApplicationPage = await repository.listCandidateApplicationReadPage('user-prisma-1', {
    page: 3,
    pageSize: 1,
  });
  assert.equal(emptyCandidateApplicationPage.total, 2);
  assert.deepEqual(emptyCandidateApplicationPage.items, []);
  assert.deepEqual(calls[2], {
    delegate: 'application',
    method: 'findMany',
    args: {
      where: { userId: 'user-prisma-1' },
      include: applicationReadPrismaInclude,
      orderBy: applicationReadPrismaOrderBy,
      skip: 2,
      take: 1,
    },
  });
  assert.deepEqual(calls[3], {
    delegate: 'application',
    method: 'count',
    args: {
      where: { userId: 'user-prisma-1' },
    },
  });

  const applicationList = await repository.listEnterpriseApplicationReadModels('company-prisma-1', {
    keyword: '秦小暖',
    status: ApplicationStatus.InterviewInvited,
    resumeExperience: '3-5年',
    resumeEducation: '本科',
  });
  assert.equal(applicationList[0]?.applicationId, 'application-prisma-1');
  assert.deepEqual(calls[4], {
    delegate: 'application',
    method: 'findMany',
    args: {
      where: buildEnterpriseApplicationReadWhere('company-prisma-1', {
        keyword: '秦小暖',
        status: ApplicationStatus.InterviewInvited,
        resumeExperience: '3-5年',
        resumeEducation: '本科',
      }),
      include: applicationReadPrismaInclude,
      orderBy: applicationReadPrismaOrderBy,
    },
  });

  const applicationDetail = await repository.getEnterpriseApplicationReadModel('company-prisma-1', 'missing-application');
  assert.equal(applicationDetail, null);
  assert.deepEqual(calls[5], {
    delegate: 'application',
    method: 'findFirst',
    args: {
      where: buildEnterpriseApplicationReadDetailWhere('company-prisma-1', 'missing-application'),
      include: applicationReadPrismaInclude,
    },
  });

  const enterpriseList = await repository.listEnterpriseInterviewReadModels('company-prisma-1', {
    status: InterviewStatus.PendingConfirmation,
    keyword: '秦小暖',
  });
  assert.equal(enterpriseList[0]?.interview.interviewId, 'interview-prisma-1');
  assert.deepEqual(calls[6], {
    delegate: 'interview',
    method: 'findMany',
    args: {
      where: buildEnterpriseInterviewReadWhere('company-prisma-1', {
        status: InterviewStatus.PendingConfirmation,
        keyword: '秦小暖',
      }),
      include: interviewReadPrismaInclude,
      orderBy: interviewReadPrismaOrderBy,
    },
  });

  const enterpriseDetail = await repository.getEnterpriseInterviewReadModel('company-prisma-1', 'interview-prisma-1');
  assert.equal(enterpriseDetail?.application.companyId, 'company-prisma-1');
  assert.deepEqual(calls[7], {
    delegate: 'interview',
    method: 'findFirst',
    args: {
      where: buildEnterpriseInterviewReadDetailWhere('company-prisma-1', 'interview-prisma-1'),
      include: interviewReadPrismaInclude,
    },
  });

  const candidateList = await repository.listCandidateInterviewReadModels('user-prisma-1', {});
  assert.equal(candidateList[0]?.application.userId, 'user-prisma-1');
  assert.deepEqual(calls[8], {
    delegate: 'interview',
    method: 'findMany',
    args: {
      where: buildCandidateInterviewReadWhere('user-prisma-1', {}),
      include: interviewReadPrismaInclude,
      orderBy: interviewReadPrismaOrderBy,
    },
  });

  const candidateDetail = await repository.getCandidateInterviewReadModel('user-prisma-1', 'missing-interview');
  assert.equal(candidateDetail, null);
  assert.deepEqual(calls[9], {
    delegate: 'interview',
    method: 'findFirst',
    args: {
      where: buildCandidateInterviewReadDetailWhere('user-prisma-1', 'missing-interview'),
      include: interviewReadPrismaInclude,
    },
  });

  const leadReadNow = new Date('2026-07-20T12:00:00.000Z');
  const leadList = await repository.listAdminLeadReadModels({
    status: DeliveryLeadStatus.PendingAssignment,
    candidateNameOrMobile: '秦小暖',
    slaStatus: 'overdue',
  }, leadReadNow);
  assert.equal(leadList[0]?.lead.leadId, 'lead-prisma-1');
  assert.equal(leadList[0]?.application.applicationId, 'application-prisma-1');
  assert.deepEqual(calls[10], {
    delegate: 'applicationLead',
    method: 'findMany',
    args: {
      where: buildAdminApplicationLeadReadWhere({
        status: DeliveryLeadStatus.PendingAssignment,
        candidateNameOrMobile: '秦小暖',
        slaStatus: 'overdue',
      }, leadReadNow),
      include: applicationLeadReadPrismaInclude,
      orderBy: applicationLeadReadPrismaOrderBy,
    },
  });

  const leadDetail = await repository.getAdminLeadReadModel('missing-lead');
  assert.equal(leadDetail, null);
  assert.deepEqual(calls[11], {
    delegate: 'applicationLead',
    method: 'findFirst',
    args: {
      where: buildAdminApplicationLeadReadDetailWhere('missing-lead'),
      include: applicationLeadReadPrismaInclude,
    },
  });

  const interviewPaginationRepository = repository as typeof repository & {
    listEnterpriseInterviewReadPage(
      companyId: string,
      filter: { method?: string },
      pagination: { page?: number | string; pageSize?: number | string },
    ): Promise<{ items: Array<{ interview: { interviewId: string } }>; total: number }>;
  };
  const secondMethodPage = await interviewPaginationRepository.listEnterpriseInterviewReadPage(
    'company-prisma-1',
    { method: 'online' },
    { page: 2, pageSize: 1 },
  );
  assert.equal(secondMethodPage.total, 2);
  assert.equal(secondMethodPage.items[0]?.interview.interviewId, 'interview-prisma-1');
  assert.deepEqual(calls[12], {
    delegate: 'interview',
    method: 'findMany',
    args: {
      where: { application: { companyId: 'company-prisma-1' }, interviewMethod: 'online' },
      include: interviewReadPrismaInclude,
      orderBy: interviewReadPrismaOrderBy,
      skip: 1,
      take: 1,
    },
  });
  assert.deepEqual(calls[13], {
    delegate: 'interview',
    method: 'count',
    args: { where: { application: { companyId: 'company-prisma-1' }, interviewMethod: 'online' } },
  });
  const emptyMethodPage = await interviewPaginationRepository.listEnterpriseInterviewReadPage(
    'company-prisma-1',
    { method: 'online' },
    { page: 3, pageSize: 1 },
  );
  assert.equal(emptyMethodPage.total, 2);
  assert.deepEqual(emptyMethodPage.items, []);

  const mappedLead = mapPrismaApplicationLeadReadRowToReadModel(leadRow);
  assert.deepEqual(mappedLead, {
    lead: {
      leadId: 'lead-prisma-1',
      applicationId: 'application-prisma-1',
      source: 'candidate_apply',
      userId: 'user-prisma-1',
      candidateName: '秦小暖',
      candidateMobileMasked: '137****1111',
      companyId: 'company-prisma-1',
      companyName: '暖益科技有限公司',
      jobId: 'job-prisma-1',
      jobTitle: '客服专员',
      applicationStatus: ApplicationStatus.InterviewInvited,
      leadStatus: DeliveryLeadStatus.PendingAssignment,
      statusStartedAt: now.toISOString(),
      assignedTo: undefined,
      assignedStaffId: undefined,
      nextFollowAt: undefined,
      timeoutType: undefined,
      priority: 'normal',
      latestRemark: '待平台分配',
      completionReason: undefined,
      createdAt: now.toISOString(),
      updatedAt: now.toISOString(),
      followRecords: [
        {
          followId: 'follow-prisma-1',
          contactTarget: 'candidate',
          contactResult: 'follow_recorded',
          note: '已沟通',
          demandTags: ['稳定就业'],
          nextFollowAt: undefined,
          operatorId: 'admin-prisma-1',
          createdAt: now.toISOString(),
        },
      ],
    },
    application: mapPrismaInterviewReadRowToReadModel(interviewRow).application,
  });

  const namedLead = attachLeadFollowOperatorNames(mappedLead, new Map([['admin-prisma-1', '平台客服']]));
  assert.equal(namedLead.lead.followRecords[0]?.operatorName, '平台客服');

  assert.deepEqual(applicationLeadReadPrismaInclude, {
    application: {
      include: {
        statusHistory: true,
        interviews: {
          take: 1,
          orderBy: { updatedAt: 'desc' },
          include: { statusHistory: true },
        },
      },
    },
    followRecords: true,
  });
  assert.deepEqual(applicationLeadReadPrismaOrderBy, { updatedAt: 'desc' });
  assert.deepEqual(applicationReadPrismaInclude, {
    resumeAttachments: true,
    statusHistory: { orderBy: [{ createdAt: 'asc' }, { id: 'asc' }] },
    interviews: {
      take: 1,
      orderBy: { updatedAt: 'desc' },
      include: { statusHistory: true },
    },
  });
  assert.deepEqual(applicationReadPrismaOrderBy, { updatedAt: 'desc' });
  assert.deepEqual(createResumeLeadReadPaginationPlan({ page: 3, pageSize: 20 }), {
    skip: 40,
    take: 20,
    page: 3,
    pageSize: 20,
  });
  assert.deepEqual(createResumeLeadReadPaginationPlan({ page: '0', pageSize: '200' }), {
    skip: 0,
    take: 100,
    page: 1,
    pageSize: 100,
  });
  assert.deepEqual(buildAdminApplicationLeadReadDetailWhere('lead-prisma-1'), { id: 'lead-prisma-1' });
  assert.deepEqual(buildEnterpriseApplicationReadDetailWhere('company-prisma-1', 'application-prisma-1'), {
    id: 'application-prisma-1',
    companyId: 'company-prisma-1',
  });
  assert.deepEqual(buildAdminApplicationLeadReadWhere({ companyName: '暖益', submittedFrom: now.toISOString() }), {
    AND: [
      { companyName: { contains: '暖益', mode: 'insensitive' } },
      { createdAt: { gte: now.toISOString() } },
    ],
  });
  assert.equal(createResumeLeadReadRepositoryProvider(prisma) instanceof ResumeLeadPrismaReadRepository, true);
  assert.equal(createResumeLeadReadRepositoryProviderFromUnknown(prisma) instanceof ResumeLeadPrismaReadRepository, true);
  assert.equal(createResumeLeadReadRepositoryProviderFromUnknown({}), null);
  assert.equal(createResumeLeadReadRepositoryProvider(undefined), null);
  assert.equal(resolveResumeLeadPersistenceMode({}), 'auto');
  assert.equal(resolveResumeLeadPersistenceMode({ NUNYI_API_PERSISTENCE_MODE: 'prisma' }), 'prisma');
  assert.equal(resolveResumeLeadPersistenceMode({ NUNYI_API_PERSISTENCE_MODE: 'memory' }), 'memory');
  assert.throws(
    () => resolveResumeLeadPersistenceMode({ NUNYI_API_PERSISTENCE_MODE: 'postgres' }),
    /Unsupported NUNYI_API_PERSISTENCE_MODE: postgres/,
  );
  assert.equal(typeof RESUME_LEAD_PRISMA_READ_REPOSITORY, 'symbol');
}

export async function runResumeLeadPrismaReadContract() {
  await runInterviewPrismaReadAdapterContract();
  await runPrismaReadWiringContract();
  runInterviewPrismaMapperContract();
  runPersistenceModeGuardContract();
}

if (process.argv[1]?.endsWith('resume-lead-prisma-read-contract.test.ts')) {
  void runResumeLeadPrismaReadContract().then(() => {
    console.log('resume lead prisma read contract passed');
  });
}
