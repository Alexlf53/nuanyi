import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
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
import { ResumeLeadRepository } from '../src/modules/domain/applications/resume-lead.repository';
import { ApplicationStatus, DeliveryLeadStatus, InterviewStatus } from '@nuanyi/shared-kernel';
import { BadRequestException, NotFoundException } from '@nestjs/common';

function createDomain() {
  return new ResumeLeadDomainService(new ResumeLeadRepository());
}

function readWorkspaceFile(relativePath: string): string {
  const candidates = [
    resolve(process.cwd(), relativePath),
    resolve(process.cwd(), '..', '..', relativePath),
  ];
  const filePath = candidates.find((candidate) => existsSync(candidate));

  if (!filePath) {
    throw new Error(`Workspace file not found: ${relativePath}`);
  }

  return readFileSync(filePath, 'utf8');
}

function readWorkspaceDirectory(relativePath: string): string[] {
  const candidates = [
    resolve(process.cwd(), relativePath),
    resolve(process.cwd(), '..', '..', relativePath),
  ];
  const directoryPath = candidates.find((candidate) => existsSync(candidate));

  if (!directoryPath) {
    throw new Error(`Workspace directory not found: ${relativePath}`);
  }

  return readdirSync(directoryPath).sort();
}

function getPrismaModelBlock(schema: string, modelName: string): string {
  const match = new RegExp(`model ${modelName} \\{([\\s\\S]*?)\\n\\}`).exec(schema);

  if (!match) {
    throw new Error(`Missing Prisma model ${modelName}`);
  }

  return match[1] as string;
}

function assertModelContains(schema: string, modelName: string, snippets: string[]) {
  const block = getPrismaModelBlock(schema, modelName);

  for (const snippet of snippets) {
    assert.equal(
      block.includes(snippet),
      true,
      `Expected Prisma model ${modelName} to include: ${snippet}`,
    );
  }
}

class PrismaReadyReadBoundaryRepository extends ResumeLeadRepository {
  listInterviews(): ApplicationInterviewRecord[] {
    throw new Error('Domain interview read path must use scoped repository queries');
  }
}

class RecordingReadRepository implements ResumeLeadPrismaReadRepositoryPort {
  readonly calls: string[] = [];

  constructor(
    private readonly fixtures: {
      application: ApplicationRecord;
      interviewModel: InterviewReadModel;
      leadModel: { lead: ApplicationLeadRecord; application: ApplicationRecord };
    },
  ) {}

  async listEnterpriseApplicationReadModels(companyId: string): Promise<ApplicationRecord[]> {
    this.calls.push(`listEnterpriseApplicationReadModels:${companyId}`);

    return [this.fixtures.application];
  }

  async getEnterpriseApplicationReadModel(companyId: string, applicationId: string): Promise<ApplicationRecord | null> {
    this.calls.push(`getEnterpriseApplicationReadModel:${companyId}:${applicationId}`);

    return applicationId === 'missing-application' ? null : this.fixtures.application;
  }

  async listEnterpriseInterviewReadModels(companyId: string): Promise<InterviewReadModel[]> {
    this.calls.push(`listEnterpriseInterviewReadModels:${companyId}`);

    return [this.fixtures.interviewModel];
  }

  async getEnterpriseInterviewReadModel(companyId: string, interviewId: string): Promise<InterviewReadModel | null> {
    this.calls.push(`getEnterpriseInterviewReadModel:${companyId}:${interviewId}`);

    return interviewId === 'missing-interview' ? null : this.fixtures.interviewModel;
  }

  async listCandidateInterviewReadModels(userId: string): Promise<InterviewReadModel[]> {
    this.calls.push(`listCandidateInterviewReadModels:${userId}`);

    return [this.fixtures.interviewModel];
  }

  async getCandidateInterviewReadModel(userId: string, interviewId: string): Promise<InterviewReadModel | null> {
    this.calls.push(`getCandidateInterviewReadModel:${userId}:${interviewId}`);

    return interviewId === 'missing-interview' ? null : this.fixtures.interviewModel;
  }

  async listAdminLeadReadModels(): Promise<Array<{ lead: ApplicationLeadRecord; application: ApplicationRecord }>> {
    this.calls.push('listAdminLeadReadModels');

    return [this.fixtures.leadModel];
  }

  async getAdminLeadReadModel(leadId: string): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord } | null> {
    this.calls.push(`getAdminLeadReadModel:${leadId}`);

    return leadId === 'missing-lead' ? null : this.fixtures.leadModel;
  }
}

class RecordingWriteRepository implements ResumeLeadPrismaWriteRepositoryPort {
  readonly calls: Array<{
    action: 'createApplicationWithLead' | 'updateApplicationStatus' | 'inviteEnterpriseApplicationInterview';
    application: ApplicationRecord;
    lead?: ApplicationLeadRecord;
    interview?: ApplicationInterviewRecord;
  }> = [];

  async createApplicationWithLead(input: {
    application: ApplicationRecord;
    lead: ApplicationLeadRecord;
  }): Promise<{ application: ApplicationRecord; lead: ApplicationLeadRecord }> {
    this.calls.push({ action: 'createApplicationWithLead', ...input });

    return input;
  }

  async updateApplicationStatus(input: { application: ApplicationRecord }): Promise<ApplicationRecord> {
    this.calls.push({ action: 'updateApplicationStatus', application: input.application });

    return input.application;
  }

  async inviteEnterpriseApplicationInterview(input: {
    application: ApplicationRecord;
    interview: ApplicationInterviewRecord;
  }): Promise<{ application: ApplicationRecord; interview: ApplicationInterviewRecord }> {
    this.calls.push({
      action: 'inviteEnterpriseApplicationInterview',
      application: input.application,
      interview: input.interview,
    });

    return input;
  }
}

function runMiniappResumeContract() {
  const service = new MiniappResumeApplicationService(createDomain());

  const current = service.getCurrent({ userId: 'user-demo-1' });
  assert.equal(current.resumeId, 'resume-demo-1');
  assert.equal(current.basicInfo.name, '林小暖');
  assert.equal(current.basicInfo.mobile, '13812345678');
  assert.equal(current.disabilityInfo.disabilityCertificateNumber, undefined);
  assert.deepEqual(current.missingRequiredFields, ['workExperienceOrEducation']);
  assert.deepEqual(current.completion.missingItems, ['workExperienceOrEducation']);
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
  assert.deepEqual(partial.completion.missingItems, ['disabilityInfo', 'workExperienceOrEducation']);
}

async function runMiniappApplicationCreateContract() {
  const domain = createDomain();
  const applicationService = new MiniappApplicationApplicationService(domain);
  const enterpriseService = new EnterpriseApplicationApplicationService(domain);
  const adminService = new AdminApplicationLeadApplicationService(domain);

  const incompletePrecheck = applicationService.precheck({ userId: 'user-new-query' }, { jobId: 'job-demo-1' });
  assert.equal(incompletePrecheck.canApply, false);
  assert.deepEqual(incompletePrecheck.blockReasons, [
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

  const missingJobPrecheck = applicationService.precheck({ userId: 'user-apply-ready' }, { jobId: 'missing-job' });
  assert.equal(missingJobPrecheck.canApply, false);
  assert.deepEqual(missingJobPrecheck.blockReasons, ['job_not_found']);
  await assert.rejects(
    () => applicationService.create({ userId: 'user-apply-ready' }, { jobId: 'missing-job' }),
    /Job not found/,
  );

  const offlineJobPrecheck = applicationService.precheck({ userId: 'user-apply-ready' }, { jobId: 'job-demo-offline' });
  assert.equal(offlineJobPrecheck.canApply, false);
  assert.deepEqual(offlineJobPrecheck.blockReasons, ['job_not_published']);
  await assert.rejects(
    () => applicationService.create({ userId: 'user-apply-ready' }, { jobId: 'job-demo-offline' }),
    /Job is not published/,
  );

  const precheck = applicationService.precheck({ userId: 'user-apply-ready' }, { jobId: 'job-demo-1' });
  assert.equal(precheck.canApply, true);
  assert.equal(precheck.jobId, 'job-demo-1');
  assert.equal(precheck.jobTitle, '客服专员');
  assert.equal(precheck.companyId, 'company-demo-1');
  assert.equal(precheck.companyName, '暖益科技有限公司');
  assert.equal(precheck.resumeCompletion.score, 100);
  assert.deepEqual(precheck.blockReasons, []);

  const created = await applicationService.create({ userId: 'user-apply-ready' }, { jobId: 'job-demo-1' });
  assert.equal(created.status, 'submitted');
  assert.equal(created.leadStatus, 'pending_assignment');
  assert.equal(created.job.jobId, 'job-demo-1');
  assert.equal(created.job.title, '客服专员');
  assert.equal(created.company.companyId, 'company-demo-1');
  assert.equal(created.resumeSnapshot.resumeId, 'resume-apply-ready');
  assert.equal(created.resumeSnapshot.completion.score, 100);

  const duplicatePrecheck = applicationService.precheck({ userId: 'user-apply-ready' }, { jobId: 'job-demo-1' });
  assert.equal(duplicatePrecheck.canApply, false);
  assert.deepEqual(duplicatePrecheck.blockReasons, ['duplicate_application']);
  assert.equal(duplicatePrecheck.existingApplicationId, created.applicationId);
  await assert.rejects(
    () => applicationService.create({ userId: 'user-apply-ready' }, { jobId: 'job-demo-1' }),
    /Duplicate application/,
  );

  const enterpriseList = await enterpriseService.list(
    { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
    { candidateName: '许新暖', page: 1, pageSize: 10 },
  );
  assert.equal(enterpriseList.pagination.totalItems, 1);
  assert.equal(enterpriseList.items[0]?.applicationId, created.applicationId);
  assert.equal(enterpriseList.items[0]?.resumeSummary.mobileMasked, '139****1111');
  assert.equal(JSON.stringify(enterpriseList.items[0]).includes('13900001111'), false);

  const adminList = await adminService.list(
    { accountId: 'admin-demo-1' },
    { candidateNameOrMobile: '13900001111', status: 'pending_assignment', page: 1, pageSize: 10 },
  );
  assert.equal(adminList.pagination.totalItems, 1);
  assert.equal(adminList.items[0]?.leadId, created.leadId);
  assert.equal(adminList.items[0]?.applicationStatus, 'submitted');
  assert.equal(adminList.items[0]?.leadStatus, 'pending_assignment');
  assert.equal(adminList.items[0]?.source, 'candidate_apply');
  assert.equal(typeof adminList.items[0]?.statusStartedAt, 'string');
  assert.equal(adminList.items[0]?.statusDurationDays, 0);
  assert.equal(JSON.stringify(adminList.items[0]).includes('13900001111'), false);
}

async function runEnterpriseApplicationsContract() {
  const domain = createDomain();
  const service = new EnterpriseApplicationApplicationService(domain);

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
      ['mark_suitable', true],
      ['mark_not_suitable', true],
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
  assert.equal(detail.resumeSnapshot.basicInfo.mobile, undefined);
  assert.equal(detail.resumeSnapshot.disabilityInfo.disabilityCertificateNumber, undefined);
  assert.equal(detail.statusHistory.length >= 1, true);
  assert.equal(detail.availableActions.find((action) => action.action === 'mark_suitable')?.enabled, true);

  await assert.rejects(
    () => service.getDetail({ companyId: 'company-other', accountId: 'enterprise-account-2' }, 'application-demo-1'),
    /Application not found/,
  );
}

async function runEnterpriseApplicationActionsContract() {
  const domain = createDomain();
  const service = new EnterpriseApplicationApplicationService(domain);
  const scope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  const suitable = await service.markSuitable(scope, 'application-demo-1', { remark: '候选人与岗位匹配' });
  assert.equal(suitable.status, ApplicationStatus.SuitablePendingInvite);
  assert.equal(suitable.statusSource, 'enterprise');
  assert.equal(suitable.statusHistory.at(-1)?.fromStatus, ApplicationStatus.Submitted);
  assert.equal(suitable.statusHistory.at(-1)?.toStatus, ApplicationStatus.SuitablePendingInvite);
  assert.equal(suitable.statusHistory.at(-1)?.operatorId, 'enterprise-account-1');
  assert.equal(suitable.availableActions.find((action) => action.action === 'invite_interview')?.enabled, true);
  assert.equal(
    (await service.getDetail(scope, 'application-demo-1')).status,
    ApplicationStatus.SuitablePendingInvite,
  );

  const notSuitable = await service.markNotSuitable(scope, 'application-demo-3', { reason: '岗位经验不匹配' });
  assert.equal(notSuitable.status, ApplicationStatus.NotSuitable);
  assert.equal(notSuitable.statusHistory.at(-1)?.fromStatus, ApplicationStatus.Viewed);
  assert.equal(notSuitable.statusHistory.at(-1)?.toStatus, ApplicationStatus.NotSuitable);
  assert.equal(
    notSuitable.availableActions.every((action) => action.enabled === false && typeof action.disabledReason === 'string'),
    true,
  );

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

  await assert.rejects(
    () => service.markSuitable(scope, 'application-demo-2', {}),
    /Application action is not available/,
  );
  assert.notEqual(invited.status, ApplicationStatus.ContinueProcessing);
}

async function runInterviewStateMachineContract() {
  const domain = createDomain();
  const scope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  await domain.markEnterpriseApplicationSuitable(scope, 'application-demo-1', { remark: '进入邀约前置状态' });
  const { interview } = await domain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
  });

  assert.equal(interview.status, InterviewStatus.PendingConfirmation);
  assert.equal(interview.statusHistory.at(-1)?.toStatus, InterviewStatus.PendingConfirmation);

  const accepted = domain.transitionInterview(scope, interview.interviewId, {
    status: InterviewStatus.Accepted,
    remark: '求职者接受邀约',
  });
  assert.equal(accepted.status, InterviewStatus.Accepted);
  assert.equal(accepted.statusHistory.at(-1)?.fromStatus, InterviewStatus.PendingConfirmation);
  assert.equal(accepted.statusHistory.at(-1)?.toStatus, InterviewStatus.Accepted);

  const pendingInterview = domain.transitionInterview(scope, interview.interviewId, {
    status: InterviewStatus.PendingInterview,
    remark: '到达面试日',
  });
  assert.equal(pendingInterview.status, InterviewStatus.PendingInterview);

  const completed = domain.transitionInterview(scope, interview.interviewId, {
    status: InterviewStatus.Completed,
    remark: '面试已完成',
  });
  assert.equal(completed.status, InterviewStatus.Completed);

  const passed = domain.transitionInterview(scope, interview.interviewId, {
    status: InterviewStatus.Passed,
    remark: '面试通过',
  });
  assert.equal(passed.status, InterviewStatus.Passed);

  const reinvited = domain.reinviteEnterpriseApplicationInterview(scope, interview.interviewId, {
    interviewTime: '2026-07-08T10:00:00.000Z',
    interviewMethod: 'offline',
    interviewAddress: '杭州市西湖区暖益路 1 号',
    remark: '发起第二轮面试',
  });
  assert.equal(reinvited.previousInterview.status, InterviewStatus.Passed);
  assert.equal(reinvited.interview.status, InterviewStatus.PendingConfirmation);
  assert.notEqual(reinvited.interview.interviewId, interview.interviewId);

  const createPendingInterview = async () => {
    const nextDomain = createDomain();
    await nextDomain.markEnterpriseApplicationSuitable(scope, 'application-demo-1', { remark: '准备面试流转路径' });

    const result = await nextDomain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', {});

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
      nextDomain.transitionInterview(scope, nextInterview.interviewId, { status: InterviewStatus.Accepted });
      nextDomain.transitionInterview(scope, nextInterview.interviewId, { status: InterviewStatus.PendingInterview });
      nextDomain.transitionInterview(scope, nextInterview.interviewId, { status: InterviewStatus.Completed });
    }

    const terminal = nextDomain.transitionInterview(scope, nextInterview.interviewId, { status });
    const nextRound = nextDomain.reinviteEnterpriseApplicationInterview(scope, terminal.interviewId, {});

    assert.equal(nextRound.previousInterview.status, status);
    assert.equal(nextRound.interview.status, InterviewStatus.PendingConfirmation);
  }

  const rejectedPathDomain = createDomain();
  await rejectedPathDomain.markEnterpriseApplicationSuitable(scope, 'application-demo-1', { remark: '准备拒绝路径' });
  const { interview: rejectedInterview } = await rejectedPathDomain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', {});
  const rejected = rejectedPathDomain.transitionInterview(scope, rejectedInterview.interviewId, {
    status: InterviewStatus.Rejected,
  });
  assert.equal(rejected.status, InterviewStatus.Rejected);

  const expiredPathDomain = createDomain();
  await expiredPathDomain.markEnterpriseApplicationSuitable(scope, 'application-demo-1', { remark: '准备超时路径' });
  const { interview: expiredInterview } = await expiredPathDomain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', {});
  const expired = expiredPathDomain.transitionInterview(scope, expiredInterview.interviewId, {
    status: InterviewStatus.Expired,
  });
  assert.equal(expired.status, InterviewStatus.Expired);

  const cancelledPathDomain = createDomain();
  await cancelledPathDomain.markEnterpriseApplicationSuitable(scope, 'application-demo-1', { remark: '准备取消路径' });
  const { interview: cancelledInterview } = await cancelledPathDomain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', {});
  const cancelled = cancelledPathDomain.transitionInterview(scope, cancelledInterview.interviewId, {
    status: InterviewStatus.Cancelled,
  });
  assert.equal(cancelled.status, InterviewStatus.Cancelled);

  const notPassedPathDomain = createDomain();
  await notPassedPathDomain.markEnterpriseApplicationSuitable(scope, 'application-demo-1', { remark: '准备暂未通过路径' });
  const { interview: notPassedInterview } = await notPassedPathDomain.inviteEnterpriseApplicationInterview(scope, 'application-demo-1', {});
  notPassedPathDomain.transitionInterview(scope, notPassedInterview.interviewId, {
    status: InterviewStatus.Accepted,
  });
  notPassedPathDomain.transitionInterview(scope, notPassedInterview.interviewId, {
    status: InterviewStatus.PendingInterview,
  });
  notPassedPathDomain.transitionInterview(scope, notPassedInterview.interviewId, {
    status: InterviewStatus.Completed,
  });
  const notPassed = notPassedPathDomain.transitionInterview(scope, notPassedInterview.interviewId, {
    status: InterviewStatus.NotPassed,
  });
  assert.equal(notPassed.status, InterviewStatus.NotPassed);

  assert.throws(
    () => domain.transitionInterview(scope, reinvited.interview.interviewId, { status: InterviewStatus.Completed }),
    /Interview transition is not available/,
  );
  assert.throws(
    () => domain.reinviteEnterpriseApplicationInterview(scope, reinvited.interview.interviewId, {}),
    /Interview reinvite is not available/,
  );
}

async function runInterviewActionsHttpContract() {
  const domain = createDomain();
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(domain);
  const enterpriseInterviewService = new EnterpriseInterviewApplicationService(domain);
  const enterpriseController = new EnterpriseInterviewController(enterpriseInterviewService);
  const miniappInterviewService = new MiniappInterviewApplicationService(domain);
  const miniappController = new MiniappInterviewController(miniappInterviewService);
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  await enterpriseApplicationService.markSuitable(enterpriseScope, 'application-demo-1', { remark: '准备 HTTP 面试动作' });
  const invited = await enterpriseApplicationService.inviteInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
  });
  const interviewId = invited.interview?.interviewId as string;

  const accepted = miniappController.accept(
    interviewId,
    'user-demo-1',
    { remark: '求职者接受' },
  );
  assert.equal(accepted.success, true);
  assert.equal(accepted.data.interview.status, InterviewStatus.Accepted);
  assert.equal(accepted.data.interview.statusHistory.at(-1)?.sourceType, 'candidate');

  const pending = enterpriseController.markPendingInterview(
    interviewId,
    'company-demo-1',
    'enterprise-account-1',
    { remark: '进入待面试' },
  );
  assert.equal(pending.data.interview.status, InterviewStatus.PendingInterview);

  const completed = enterpriseController.complete(
    interviewId,
    'company-demo-1',
    'enterprise-account-1',
    { remark: '面试结束' },
  );
  assert.equal(completed.data.interview.status, InterviewStatus.Completed);

  const passed = enterpriseController.markPassed(
    interviewId,
    'company-demo-1',
    'enterprise-account-1',
    { remark: '通过' },
  );
  assert.equal(passed.data.interview.status, InterviewStatus.Passed);

  const reinvited = enterpriseController.reinvite(
    interviewId,
    'company-demo-1',
    'enterprise-account-1',
    {
      scheduledAt: '2026-07-08T10:00:00.000Z',
      contactMethod: 'offline',
      remark: '二面',
    },
  );
  assert.equal(reinvited.data.previousInterview.status, InterviewStatus.Passed);
  assert.equal(reinvited.data.interview.status, InterviewStatus.PendingConfirmation);

  assert.throws(
    () => enterpriseController.complete(reinvited.data.interview.interviewId, 'company-demo-1', 'enterprise-account-1', {}),
    BadRequestException,
  );
  assert.throws(
    () => enterpriseController.cancel(reinvited.data.interview.interviewId, 'company-other', 'enterprise-account-2', {}),
    NotFoundException,
  );
  assert.throws(
    () => miniappController.reject(reinvited.data.interview.interviewId, 'user-other', {}),
    NotFoundException,
  );
  assert.throws(
    () => enterpriseController.reinvite(reinvited.data.interview.interviewId, 'company-demo-1', 'enterprise-account-1', {}),
    BadRequestException,
  );

  const rejectDomain = createDomain();
  const rejectEnterpriseService = new EnterpriseApplicationApplicationService(rejectDomain);
  const rejectMiniappController = new MiniappInterviewController(new MiniappInterviewApplicationService(rejectDomain));
  await rejectEnterpriseService.markSuitable(enterpriseScope, 'application-demo-1', { remark: '准备拒绝入口' });
  const rejectInvite = await rejectEnterpriseService.inviteInterview(enterpriseScope, 'application-demo-1', {});
  const rejected = rejectMiniappController.reject(
    rejectInvite.interview?.interviewId as string,
    'user-demo-1',
    { remark: '求职者拒绝' },
  );
  assert.equal(rejected.data.interview.status, InterviewStatus.Rejected);

  const notPassedDomain = createDomain();
  const notPassedEnterpriseService = new EnterpriseApplicationApplicationService(notPassedDomain);
  const notPassedController = new EnterpriseInterviewController(new EnterpriseInterviewApplicationService(notPassedDomain));
  await notPassedEnterpriseService.markSuitable(enterpriseScope, 'application-demo-1', { remark: '准备暂未通过入口' });
  const notPassedInvite = await notPassedEnterpriseService.inviteInterview(enterpriseScope, 'application-demo-1', {});
  const notPassedInterviewId = notPassedInvite.interview?.interviewId as string;
  notPassedDomain.transitionInterview(enterpriseScope, notPassedInterviewId, { status: InterviewStatus.Accepted });
  notPassedDomain.transitionInterview(enterpriseScope, notPassedInterviewId, { status: InterviewStatus.PendingInterview });
  notPassedDomain.transitionInterview(enterpriseScope, notPassedInterviewId, { status: InterviewStatus.Completed });
  const notPassed = notPassedController.markNotPassed(
    notPassedInterviewId,
    'company-demo-1',
    'enterprise-account-1',
    { remark: '暂未通过' },
  );
  assert.equal(notPassed.data.interview.status, InterviewStatus.NotPassed);
}

async function runInterviewReadHttpContract() {
  const domain = createDomain();
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(domain);
  const enterpriseInterviewService = new EnterpriseInterviewApplicationService(domain);
  const enterpriseController = new EnterpriseInterviewController(enterpriseInterviewService);
  const miniappInterviewService = new MiniappInterviewApplicationService(domain);
  const miniappController = new MiniappInterviewController(miniappInterviewService);
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  await enterpriseApplicationService.markSuitable(enterpriseScope, 'application-demo-1', { remark: '准备面试读接口' });
  const invited = await enterpriseApplicationService.inviteInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    interviewAddress: 'https://meeting.example.com/nuanyi',
    contactName: '王 HR',
    contactMobile: '13800001111',
    remark: '线上初面',
  });
  const interviewId = invited.interview?.interviewId as string;

  const enterpriseList = await enterpriseController.list(
    'company-demo-1',
    'enterprise-account-1',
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
    'company-demo-1',
    'enterprise-account-1',
  );
  assert.equal(enterpriseDetail.data.interviewId, interviewId);
  assert.equal(enterpriseDetail.data.applicationId, 'application-demo-1');
  assert.equal(enterpriseDetail.data.statusHistory.at(-1)?.toStatus, InterviewStatus.PendingConfirmation);
  assert.equal(enterpriseDetail.data.interviewTime, '2026-07-04T10:00:00.000Z');
  assert.equal(enterpriseDetail.data.interviewMethod, 'online');
  assert.equal(enterpriseDetail.data.interviewAddress, 'https://meeting.example.com/nuanyi');
  assert.equal(enterpriseDetail.data.contactName, '王 HR');
  assert.equal(enterpriseDetail.data.contactMobile, '13800001111');
  assert.equal(enterpriseDetail.data.resumeSnapshot?.basicInfo.mobileMasked, '138****5678');
  assert.equal(JSON.stringify(enterpriseDetail.data).includes('330106199001011234'), false);

  const miniappList = await miniappController.list(
    'user-demo-1',
    { page: 1, pageSize: 10 },
  );
  assert.equal(miniappList.data.pagination.totalItems, 1);
  assert.equal(miniappList.data.items[0]?.interviewId, interviewId);
  assert.equal(miniappList.data.items[0]?.company.companyName, '暖益科技有限公司');
  assert.equal(miniappList.data.items[0]?.job.title, '客服专员');

  const miniappDetail = await miniappController.get(interviewId, 'user-demo-1');
  assert.equal(miniappDetail.data.interviewId, interviewId);
  assert.equal(miniappDetail.data.applicationId, 'application-demo-1');
  assert.equal(miniappDetail.data.status, InterviewStatus.PendingConfirmation);
  assert.equal(miniappDetail.data.company.companyName, '暖益科技有限公司');

  await assert.rejects(
    () => enterpriseController.list('company-demo-1', 'enterprise-account-1', { status: 'no_show' }),
    BadRequestException,
  );
  await assert.rejects(
    () => miniappController.list('user-demo-1', { status: 'no_show' }),
    BadRequestException,
  );
  await assert.rejects(
    () => enterpriseController.get(interviewId, 'company-other', 'enterprise-account-2'),
    NotFoundException,
  );
  await assert.rejects(
    () => miniappController.get(interviewId, 'user-other'),
    NotFoundException,
  );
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

  const fallbackLeads = await fallbackAdminService.list({ accountId: 'admin-demo-1' }, { page: 1, pageSize: 10 });
  assert.equal(fallbackLeads.items[0]?.leadId, 'lead-demo-3');

  const fallbackLeadDetail = await fallbackAdminService.getDetail({ accountId: 'admin-demo-1' }, 'lead-demo-1');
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
  await domain.markEnterpriseApplicationSuitable(enterpriseScope, 'application-demo-1', { remark: '准备 Prisma read wiring' });
  const { application, interview } = await domain.inviteEnterpriseApplicationInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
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

  const enterpriseInterviews = await enterpriseInterviewController.list(
    'company-demo-1',
    'enterprise-account-1',
    { page: 1, pageSize: 10 },
  );
  assert.equal(enterpriseInterviews.data.items[0]?.interviewId, interview.interviewId);
  assert.deepEqual(readRepository.calls.at(-1), 'listEnterpriseInterviewReadModels:company-demo-1');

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

  const leadList = await adminService.list({ accountId: 'admin-demo-1' }, { page: 1, pageSize: 10 });
  assert.equal(leadList.items[0]?.leadId, lead.leadId);
  assert.deepEqual(readRepository.calls.at(-1), 'listAdminLeadReadModels');

  const leadDetail = await adminService.getDetail({ accountId: 'admin-demo-1' }, lead.leadId);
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
    () => adminService.getDetail({ accountId: 'admin-demo-1' }, 'missing-lead'),
    NotFoundException,
  );
}

async function runInterviewPersistenceBoundaryContract() {
  const repository = new PrismaReadyReadBoundaryRepository();
  const domain = new ResumeLeadDomainService(repository);
  const enterpriseApplicationService = new EnterpriseApplicationApplicationService(domain);
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };

  await enterpriseApplicationService.markSuitable(enterpriseScope, 'application-demo-1', { remark: '准备持久化边界测试' });
  const invited = await enterpriseApplicationService.inviteInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
  });

  const enterprisePage = domain.listEnterpriseInterviews(enterpriseScope, {
    status: InterviewStatus.PendingConfirmation,
    page: 1,
    pageSize: 10,
  });
  assert.equal(enterprisePage.items[0]?.interview.interviewId, invited.interview?.interviewId);

  const miniappPage = domain.listCandidateInterviews({ userId: 'user-demo-1' }, { page: 1, pageSize: 10 });
  assert.equal(miniappPage.items[0]?.application.userId, 'user-demo-1');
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
    interviewAddress: 'https://meeting.example.com/nuanyi',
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
          id: 'application-history-prisma-1',
          fromStatus: ApplicationStatus.SuitablePendingInvite,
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
  assert.equal(mapped.application.statusHistory[0]?.toStatus, ApplicationStatus.InterviewInvited);

  assert.deepEqual(interviewReadPrismaInclude, {
    application: {
      include: {
        statusHistory: true,
      },
    },
    statusHistory: true,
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
  assert.deepEqual(buildEnterpriseInterviewReadWhere('company-prisma-1', { status: InterviewStatus.Accepted }), {
    application: {
      companyId: 'company-prisma-1',
    },
    status: InterviewStatus.Accepted,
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
      { interviewAddress: { contains: '秦小暖', mode: 'insensitive' } },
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
    },
    interview: {
      findMany: async () => [],
      findFirst: async () => null,
    },
    applicationLead: {
      findMany: async () => [],
      findFirst: async () => null,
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
      updateMany: async () => undefined,
    },
    interview: {
      ...readClient.interview,
      create: async () => undefined,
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
        fromStatus: ApplicationStatus.SuitablePendingInvite,
        toStatus: ApplicationStatus.InterviewInvited,
        sourceType: 'enterprise' as const,
        operatorId: 'enterprise-account-1',
        remark: '企业发起面试邀约',
        createdAt: now,
      },
    ],
  };
  const interviewRow = {
    id: 'interview-prisma-1',
    applicationId: 'application-prisma-1',
    status: InterviewStatus.PendingConfirmation,
    interviewTime: now,
    interviewMethod: 'online',
    interviewAddress: 'https://meeting.example.com/nuanyi',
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
        return [applicationRow];
      },
      findFirst: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'application', method: 'findFirst', args });
        return args.where && (args.where as { id?: string }).id === 'missing-application' ? null : applicationRow;
      },
    },
    interview: {
      findMany: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'interview', method: 'findMany', args });
        return [interviewRow];
      },
      findFirst: async (args: Record<string, unknown>) => {
        calls.push({ delegate: 'interview', method: 'findFirst', args });
        return args.where && (args.where as { id?: string }).id === 'missing-interview' ? null : interviewRow;
      },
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
    },
  };
  const repository = new ResumeLeadPrismaReadRepository(prisma);

  const applicationList = await repository.listEnterpriseApplicationReadModels('company-prisma-1', {
    keyword: '秦小暖',
    status: ApplicationStatus.InterviewInvited,
    resumeExperience: '3-5年',
    resumeEducation: '本科',
  });
  assert.equal(applicationList[0]?.applicationId, 'application-prisma-1');
  assert.deepEqual(calls[0], {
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
  assert.deepEqual(calls[1], {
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
  assert.deepEqual(calls[2], {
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
  assert.deepEqual(calls[3], {
    delegate: 'interview',
    method: 'findFirst',
    args: {
      where: buildEnterpriseInterviewReadDetailWhere('company-prisma-1', 'interview-prisma-1'),
      include: interviewReadPrismaInclude,
    },
  });

  const candidateList = await repository.listCandidateInterviewReadModels('user-prisma-1', {});
  assert.equal(candidateList[0]?.application.userId, 'user-prisma-1');
  assert.deepEqual(calls[4], {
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
  assert.deepEqual(calls[5], {
    delegate: 'interview',
    method: 'findFirst',
    args: {
      where: buildCandidateInterviewReadDetailWhere('user-prisma-1', 'missing-interview'),
      include: interviewReadPrismaInclude,
    },
  });

  const leadList = await repository.listAdminLeadReadModels({
    status: DeliveryLeadStatus.PendingAssignment,
    candidateNameOrMobile: '秦小暖',
  });
  assert.equal(leadList[0]?.lead.leadId, 'lead-prisma-1');
  assert.equal(leadList[0]?.application.applicationId, 'application-prisma-1');
  assert.deepEqual(calls[6], {
    delegate: 'applicationLead',
    method: 'findMany',
    args: {
      where: buildAdminApplicationLeadReadWhere({
        status: DeliveryLeadStatus.PendingAssignment,
        candidateNameOrMobile: '秦小暖',
      }),
      include: applicationLeadReadPrismaInclude,
      orderBy: applicationLeadReadPrismaOrderBy,
    },
  });

  const leadDetail = await repository.getAdminLeadReadModel('missing-lead');
  assert.equal(leadDetail, null);
  assert.deepEqual(calls[7], {
    delegate: 'applicationLead',
    method: 'findFirst',
    args: {
      where: buildAdminApplicationLeadReadDetailWhere('missing-lead'),
      include: applicationLeadReadPrismaInclude,
    },
  });

  assert.deepEqual(mapPrismaApplicationLeadReadRowToReadModel(leadRow), {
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

  assert.deepEqual(applicationLeadReadPrismaInclude, {
    application: {
      include: {
        statusHistory: true,
      },
    },
    followRecords: true,
  });
  assert.deepEqual(applicationLeadReadPrismaOrderBy, { updatedAt: 'desc' });
  assert.deepEqual(applicationReadPrismaInclude, { statusHistory: true });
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
    /Invalid resume lead persistence mode/,
  );
  assert.equal(typeof RESUME_LEAD_PRISMA_READ_REPOSITORY, 'symbol');
}

async function runApplicationPrismaWriteUowContract() {
  const domain = createDomain();
  const { application, lead } = await domain.createMiniappApplication(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-1' },
  );
  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };
  const suitableApplication = await createDomain().markEnterpriseApplicationSuitable(
    enterpriseScope,
    'application-demo-1',
    { remark: '候选人与岗位匹配' },
  );
  const notSuitableApplication = await createDomain().markEnterpriseApplicationNotSuitable(
    enterpriseScope,
    'application-demo-3',
    { reason: '岗位经验不匹配' },
  );
  const inviteDomain = createDomain();
  await inviteDomain.markEnterpriseApplicationSuitable(enterpriseScope, 'application-demo-1', {
    remark: '进入邀约前置状态',
  });
  const invited = await inviteDomain.inviteEnterpriseApplicationInterview(enterpriseScope, 'application-demo-1', {
    interviewTime: '2026-07-04T10:00:00.000Z',
    interviewMethod: 'online',
    remark: '线上初面',
  });
  const operations: Array<{ delegate: string; args: Record<string, unknown> }> = [];
  const transactionBoundClient = {
    application: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'application.create', args });
      },
      update: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'application.update', args });
      },
    },
    applicationStatusHistory: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'applicationStatusHistory.create', args });
      },
    },
    applicationLead: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'applicationLead.create', args });
      },
      updateMany: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'applicationLead.updateMany', args });
      },
    },
    interview: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'interview.create', args });
      },
    },
    interviewStatusHistory: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'interviewStatusHistory.create', args });
      },
    },
  };
  const transactionCalls: string[] = [];
  const prisma = {
    ...transactionBoundClient,
    $transaction: async <T>(callback: (tx: typeof transactionBoundClient) => Promise<T>) => {
      transactionCalls.push('begin');
      const result = await callback(transactionBoundClient);
      transactionCalls.push('commit');

      return result;
    },
  };
  const repository = new ResumeLeadPrismaWriteRepository(prisma);
  const result = await repository.createApplicationWithLead({ application, lead });

  assert.equal(result.application.applicationId, application.applicationId);
  assert.equal(result.lead.leadId, lead.leadId);
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    ['application.create', 'applicationStatusHistory.create', 'applicationLead.create'],
  );
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).id, application.applicationId);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).resumeSnapshot, application.resumeSnapshot);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).applicationId, application.applicationId);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).toStatus, ApplicationStatus.Submitted);
  assert.deepEqual((operations[2]?.args.data as Record<string, unknown>).id, lead.leadId);
  assert.deepEqual((operations[2]?.args.data as Record<string, unknown>).leadStatus, DeliveryLeadStatus.PendingAssignment);

  operations.length = 0;
  transactionCalls.length = 0;
  const updatedApplication = await repository.updateApplicationStatus({ application: suitableApplication });
  assert.equal(updatedApplication.status, ApplicationStatus.SuitablePendingInvite);
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    ['application.update', 'applicationStatusHistory.create', 'applicationLead.updateMany'],
  );
  assert.deepEqual((operations[0]?.args.where as Record<string, unknown>).id, suitableApplication.applicationId);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).status, ApplicationStatus.SuitablePendingInvite);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).fromStatus, ApplicationStatus.Submitted);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).toStatus, ApplicationStatus.SuitablePendingInvite);
  assertLeadStatusSyncOperation(operations[2], suitableApplication);

  operations.length = 0;
  transactionCalls.length = 0;
  const notSuitableUpdate = await repository.updateApplicationStatus({ application: notSuitableApplication });
  assert.equal(notSuitableUpdate.status, ApplicationStatus.NotSuitable);
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    ['application.update', 'applicationStatusHistory.create', 'applicationLead.updateMany'],
  );
  assert.deepEqual((operations[0]?.args.where as Record<string, unknown>).id, notSuitableApplication.applicationId);
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).status, ApplicationStatus.NotSuitable);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).fromStatus, ApplicationStatus.Viewed);
  assert.deepEqual((operations[1]?.args.data as Record<string, unknown>).toStatus, ApplicationStatus.NotSuitable);
  assertLeadStatusSyncOperation(operations[2], notSuitableApplication);

  operations.length = 0;
  transactionCalls.length = 0;
  const inviteResult = await repository.inviteEnterpriseApplicationInterview(invited);
  assert.equal(inviteResult.application.status, ApplicationStatus.InterviewInvited);
  assert.equal(inviteResult.interview.status, InterviewStatus.PendingConfirmation);
  assert.deepEqual(transactionCalls, ['begin', 'commit']);
  assert.deepEqual(
    operations.map((operation) => operation.delegate),
    [
      'application.update',
      'applicationStatusHistory.create',
      'applicationLead.updateMany',
      'interview.create',
      'interviewStatusHistory.create',
    ],
  );
  assert.deepEqual((operations[0]?.args.data as Record<string, unknown>).status, ApplicationStatus.InterviewInvited);
  assertLeadStatusSyncOperation(operations[2], invited.application);
  assert.deepEqual((operations[3]?.args.data as Record<string, unknown>).id, invited.interview.interviewId);
  assert.deepEqual((operations[3]?.args.data as Record<string, unknown>).applicationId, invited.application.applicationId);
  assert.deepEqual((operations[3]?.args.data as Record<string, unknown>).status, InterviewStatus.PendingConfirmation);
  assert.deepEqual(
    (operations[4]?.args.data as Record<string, unknown>).interviewId,
    invited.interview.interviewId,
  );
  assert.deepEqual(
    (operations[4]?.args.data as Record<string, unknown>).toStatus,
    InterviewStatus.PendingConfirmation,
  );
  assert.equal(createResumeLeadWriteRepositoryProvider(prisma) instanceof ResumeLeadPrismaWriteRepository, true);
  assert.equal(createResumeLeadWriteRepositoryProviderFromUnknown(prisma) instanceof ResumeLeadPrismaWriteRepository, true);
  assert.equal(createResumeLeadWriteRepositoryProviderFromUnknown({}), null);
  assert.equal(createResumeLeadWriteRepositoryProvider(undefined), null);
  assert.equal(typeof RESUME_LEAD_PRISMA_WRITE_REPOSITORY, 'symbol');
}

function assertLeadStatusSyncOperation(
  operation: { delegate: string; args: Record<string, unknown> } | undefined,
  application: ApplicationRecord,
) {
  assert.equal(operation?.delegate, 'applicationLead.updateMany');
  assert.deepEqual(operation?.args.where, { applicationId: application.applicationId });
  assert.deepEqual(operation?.args.data, {
    applicationStatus: application.status,
    updatedAt: application.updatedAt,
  });
  assert.equal(Object.hasOwn(operation?.args.data as Record<string, unknown>, 'leadStatus'), false);
  assert.equal(Object.hasOwn(operation?.args.data as Record<string, unknown>, 'completionReason'), false);
  assert.equal(Object.hasOwn(operation?.args.data as Record<string, unknown>, 'followRecords'), false);
}

async function runApplicationPrismaWriteWiringContract() {
  const fallbackDomain = createDomain();
  const fallbackCreated = await fallbackDomain.createMiniappApplication(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-1' },
  );
  assert.equal(
    fallbackDomain.getEnterpriseApplication(
      { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
      fallbackCreated.application.applicationId,
    ).applicationId,
    fallbackCreated.application.applicationId,
  );
  assert.equal(fallbackDomain.getAdminLead({ accountId: 'admin-demo-1' }, fallbackCreated.lead.leadId).lead.leadId, fallbackCreated.lead.leadId);

  const writeRepository = new RecordingWriteRepository();
  const writeDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), null, writeRepository);
  const created = await writeDomain.createMiniappApplication(
    { userId: 'user-apply-ready' },
    { jobId: 'job-demo-1' },
  );

  assert.equal(writeRepository.calls.length, 1);
  assert.equal(writeRepository.calls[0]?.action, 'createApplicationWithLead');
  assert.equal(writeRepository.calls[0]?.application.applicationId, created.application.applicationId);
  assert.equal(writeRepository.calls[0]?.lead.leadId, created.lead.leadId);
  assert.throws(
    () => writeDomain.getEnterpriseApplication(
      { companyId: 'company-demo-1', accountId: 'enterprise-account-1' },
      created.application.applicationId,
    ),
    /Application not found/,
  );

  const enterpriseScope = { companyId: 'company-demo-1', accountId: 'enterprise-account-1' };
  const suitableWriteRepository = new RecordingWriteRepository();
  const suitableDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), null, suitableWriteRepository);
  const suitable = await suitableDomain.markEnterpriseApplicationSuitable(
    enterpriseScope,
    'application-demo-1',
    { remark: '候选人与岗位匹配' },
  );
  assert.equal(suitableWriteRepository.calls.at(-1)?.action, 'updateApplicationStatus');
  assert.equal(suitableWriteRepository.calls.at(-1)?.application.applicationId, 'application-demo-1');
  assert.equal(suitableWriteRepository.calls.at(-1)?.application.status, ApplicationStatus.SuitablePendingInvite);
  assert.equal(suitable.statusHistory.at(-1)?.toStatus, ApplicationStatus.SuitablePendingInvite);
  assert.equal(
    suitableDomain.getEnterpriseApplication(enterpriseScope, 'application-demo-1').status,
    ApplicationStatus.Submitted,
  );

  const notSuitableWriteRepository = new RecordingWriteRepository();
  const notSuitableDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), null, notSuitableWriteRepository);
  const notSuitable = await notSuitableDomain.markEnterpriseApplicationNotSuitable(
    enterpriseScope,
    'application-demo-3',
    { reason: '岗位经验不匹配' },
  );
  assert.equal(notSuitableWriteRepository.calls.at(-1)?.action, 'updateApplicationStatus');
  assert.equal(notSuitableWriteRepository.calls.at(-1)?.application.status, ApplicationStatus.NotSuitable);
  assert.equal(notSuitable.statusHistory.at(-1)?.fromStatus, ApplicationStatus.Viewed);

  const inviteReadRepository = new RecordingReadRepository({
    application: suitable,
    interviewModel: {
      interview: {
        interviewId: 'interview-unused',
        applicationId: suitable.applicationId,
        status: InterviewStatus.PendingConfirmation,
        statusHistory: [],
        createdAt: suitable.updatedAt,
        updatedAt: suitable.updatedAt,
      },
      application: suitable,
    },
    leadModel: { lead: createDomain().getAdminLead({ accountId: 'admin-demo-1' }, 'lead-demo-1').lead, application: suitable },
  });
  const inviteWriteRepository = new RecordingWriteRepository();
  const inviteWriteDomain = new ResumeLeadDomainService(new ResumeLeadRepository(), inviteReadRepository, inviteWriteRepository);
  const invited = await inviteWriteDomain.inviteEnterpriseApplicationInterview(
    enterpriseScope,
    suitable.applicationId,
    { interviewTime: '2026-07-04T10:00:00.000Z', interviewMethod: 'online' },
  );
  assert.equal(inviteReadRepository.calls.at(-1), `getEnterpriseApplicationReadModel:company-demo-1:${suitable.applicationId}`);
  assert.equal(inviteWriteRepository.calls.at(-1)?.action, 'inviteEnterpriseApplicationInterview');
  assert.equal(inviteWriteRepository.calls.at(-1)?.application.status, ApplicationStatus.InterviewInvited);
  assert.equal(inviteWriteRepository.calls.at(-1)?.interview?.status, InterviewStatus.PendingConfirmation);
  assert.equal(invited.interview.applicationId, suitable.applicationId);
  assert.equal(inviteWriteDomain.listEnterpriseInterviews(enterpriseScope, {}).pagination.totalItems, 0);
}

function runInterviewPrismaSchemaContract() {
  const schema = readWorkspaceFile('prisma/schema.prisma');

  assertModelContains(schema, 'Application', [
    'userId',
    'companyId',
    'jobId',
    'jobGroupId',
    'resumeSnapshot',
    'status',
    'statusSource',
    'sourceOperator',
    'submittedAt',
    'viewedAt',
    'statusHistory',
    'interviews',
    'lead',
    '@@unique([userId, jobGroupId])',
    '@@index([companyId, status, updatedAt(sort: Desc)])',
    '@@index([userId, submittedAt(sort: Desc)])',
    '@@map("applications")',
  ]);
  assertModelContains(schema, 'ApplicationStatusHistory', [
    'applicationId',
    'fromStatus',
    'toStatus',
    'sourceType',
    'operatorId',
    'remark',
    '@@index([applicationId, createdAt(sort: Desc)])',
    '@@map("application_status_histories")',
  ]);
  assertModelContains(schema, 'Interview', [
    'applicationId',
    'roundIndex',
    'status',
    'interviewTime',
    'interviewMethod',
    'interviewAddress',
    'contactName',
    'contactMobile',
    'createdBy',
    'statusHistory',
    '@@unique([applicationId, roundIndex])',
    '@@index([applicationId, updatedAt(sort: Desc)])',
    '@@index([status, updatedAt(sort: Desc)])',
    '@@map("interviews")',
  ]);
  assertModelContains(schema, 'InterviewStatusHistory', [
    'interviewId',
    'fromStatus',
    'toStatus',
    'sourceType',
    'operatorId',
    'remark',
    '@@index([interviewId, createdAt(sort: Desc)])',
    '@@map("interview_status_histories")',
  ]);
  assertModelContains(schema, 'ApplicationLead', [
    'applicationId',
    'source',
    'userId',
    'companyId',
    'jobId',
    'applicationStatus',
    'leadStatus',
    'statusStartedAt',
    'assignedStaffId',
    'completionReason',
    'followRecords',
    '@@unique([applicationId])',
    '@@index([leadStatus, statusStartedAt(sort: Desc)])',
    '@@map("application_leads")',
  ]);
  assertModelContains(schema, 'ApplicationLeadFollowRecord', [
    'leadId',
    'contactTarget',
    'contactResult',
    'demandTags',
    'nextFollowAt',
    'operatorId',
    '@@index([leadId, createdAt(sort: Desc)])',
    '@@map("application_lead_follow_records")',
  ]);
}

function runPrismaMigrationHistoryContract() {
  const migrations = readWorkspaceDirectory('prisma/migrations').filter((item) => item !== 'migration_lock.toml');
  const jobMigration = migrations.find((item) => item.includes('job_posting_schema'));
  const interviewMigration = migrations.find((item) => item.includes('interview_application_schema'));

  assert.equal(typeof jobMigration, 'string', 'Expected a job_posting_schema migration before application migrations');
  assert.equal(typeof interviewMigration, 'string', 'Expected an interview_application_schema migration');
  assert.equal(
    (jobMigration as string) < (interviewMigration as string),
    true,
    'Job schema migration must sort before interview/application migration',
  );

  const jobMigrationSql = readWorkspaceFile(`prisma/migrations/${jobMigration}/migration.sql`);
  const interviewMigrationSql = readWorkspaceFile(`prisma/migrations/${interviewMigration}/migration.sql`);

  for (const tableName of ['jobs', 'job_audit_tasks', 'job_audit_histories', 'job_operation_logs']) {
    assert.equal(
      jobMigrationSql.includes(`CREATE TABLE "${tableName}"`),
      true,
      `Expected job migration to create ${tableName}`,
    );
  }
  assert.equal(
    interviewMigrationSql.includes('REFERENCES "jobs"("id")'),
    true,
    'Interview/application migration should still reference the jobs table created by the prior migration',
  );

  const createdTables = new Set<string>();

  for (const migration of migrations) {
    const sql = readWorkspaceFile(`prisma/migrations/${migration}/migration.sql`);
    const statements = sql.split(';').map((statement) => statement.trim()).filter(Boolean);

    for (const statement of statements) {
      for (const referencedTable of [...statement.matchAll(/REFERENCES "([^"]+)"/g)].map((match) => match[1] as string)) {
        assert.equal(
          createdTables.has(referencedTable),
          true,
          `Migration ${migration} references ${referencedTable} before it is created`,
        );
      }

      const createdTable = /CREATE TABLE "([^"]+)"/.exec(statement)?.[1];
      if (createdTable) {
        createdTables.add(createdTable);
      }
    }
  }
}

async function runAdminApplicationLeadsContract() {
  const domain = createDomain();
  const service = new AdminApplicationLeadApplicationService(domain);

  await assert.rejects(() => service.list({ accountId: '' }, {}), /Admin scope is required/);

  const list = await service.list({ accountId: 'admin-demo-1' }, { page: 1, pageSize: 10 });
  assert.equal(list.items.length, 3);
  assert.equal(list.items[0]?.leadId, 'lead-demo-3');
  assert.equal(list.items[0]?.applicationStatus, 'viewed');
  assert.equal(list.items[0]?.leadStatus, 'following');
  assert.equal(list.items[0]?.job.title, '运营助理');
  assert.equal(list.items[0]?.company.companyName, '暖益科技有限公司');
  assert.equal(list.items[0]?.candidate.mobileMasked, '138****5678');
  assert.equal(typeof list.items[0]?.latestUpdatedAt, 'string');
  assert.equal(typeof list.items[0]?.statusStartedAt, 'string');
  assert.equal(typeof list.items[0]?.statusDurationDays, 'number');

  const pageTwo = await service.list({ accountId: 'admin-demo-1' }, { page: 2, pageSize: 1 });
  assert.equal(pageTwo.pagination.totalItems, 3);
  assert.equal(pageTwo.pagination.totalPages, 3);
  assert.equal(pageTwo.items[0]?.leadId, 'lead-demo-2');

  const filtered = await service.list(
    { accountId: 'admin-demo-1' },
    {
      candidateNameOrMobile: '13812345678',
      companyName: '暖益科技',
      jobTitle: '客服',
      status: 'pending_assignment',
      city: '杭州市',
      submittedFrom: '2026-07-01T00:00:00.000Z',
      submittedTo: '2026-07-01T23:59:59.999Z',
      page: 1,
      pageSize: 10,
    },
  );
  assert.deepEqual(
    filtered.items.map((item) => item.leadId),
    ['lead-demo-1'],
  );

  const detail = await service.getDetail({ accountId: 'admin-demo-1' }, 'lead-demo-1');
  assert.equal(detail.leadId, 'lead-demo-1');
  assert.equal(detail.resumeSummary.name, '林小暖');
  assert.equal(detail.followRecords.length, 0);
  assert.equal(detail.followUpRecords.length, 0);
  assert.equal(detail.statusHistory[0]?.toStatus, 'submitted');
  assert.equal(JSON.stringify(detail).includes('13812345678'), false);
  assert.equal(JSON.stringify(detail).includes('330106199001011234'), false);
}

function runAdminLeadStateMachineContract() {
  const domain = createDomain();
  const service = new AdminApplicationLeadApplicationService(domain);
  const scope = { accountId: 'admin-demo-1' };

  const assigned = service.assign(scope, 'lead-demo-1', { assignedTo: 'service-staff-1' });
  assert.equal(assigned.leadStatus, 'pending_follow');
  assert.equal(assigned.assignedTo, 'service-staff-1');
  assert.equal(assigned.assignedStaffId, 'service-staff-1');
  assert.equal(assigned.statusDurationDays, 0);
  assert.equal(typeof assigned.statusStartedAt, 'string');

  const reassigned = service.assign(scope, 'lead-demo-1', { assignedTo: 'service-staff-2' });
  assert.equal(reassigned.leadStatus, 'pending_follow');
  assert.equal(reassigned.assignedTo, 'service-staff-2');
  assert.equal(reassigned.followUpRecords.length, 0);

  const firstFollow = service.follow(scope, 'lead-demo-1', {
    contactTarget: 'candidate',
    note: '已电话沟通，候选人愿意等待企业反馈',
    demandTags: ['稳定就业'],
    nextFollowAt: '2026-07-03T09:00:00.000Z',
  });
  assert.equal(firstFollow.leadStatus, 'following');
  assert.equal(firstFollow.followUpRecords.length, 1);
  assert.equal(firstFollow.followRecords.length, 1);
  assert.equal(firstFollow.followUpRecords[0]?.contactResult, 'follow_recorded');
  assert.equal(firstFollow.followUpRecords[0]?.operatorId, 'admin-demo-1');
  assert.equal(firstFollow.latestRemark, '已电话沟通，候选人愿意等待企业反馈');

  const secondFollow = service.follow(scope, 'lead-demo-1', {
    contactTarget: 'enterprise',
    note: '企业 HR 表示明天查看简历',
  });
  assert.equal(secondFollow.leadStatus, 'following');
  assert.equal(secondFollow.followUpRecords.length, 2);

  const completed = service.complete(scope, 'lead-demo-1', { completionReason: 'matched_success' });
  assert.equal(completed.leadStatus, 'completed');
  assert.equal(completed.completionReason, 'matched_success');
  assert.equal(completed.followUpRecords.length, 2);
}

async function main() {
  runMiniappResumeContract();
  await runMiniappApplicationCreateContract();
  await runEnterpriseApplicationsContract();
  await runEnterpriseApplicationActionsContract();
  await runInterviewStateMachineContract();
  await runInterviewActionsHttpContract();
  await runInterviewReadHttpContract();
  await runPrismaReadWiringContract();
  await runInterviewPersistenceBoundaryContract();
  runInterviewPrismaMapperContract();
  runPersistenceModeGuardContract();
  await runInterviewPrismaReadAdapterContract();
  await runApplicationPrismaWriteUowContract();
  await runApplicationPrismaWriteWiringContract();
  runInterviewPrismaSchemaContract();
  runPrismaMigrationHistoryContract();
  await runAdminApplicationLeadsContract();
  runAdminLeadStateMachineContract();

  console.log('resume lead api contract regression passed');
}

void main();
