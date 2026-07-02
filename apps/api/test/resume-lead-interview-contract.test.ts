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

export async function runResumeLeadInterviewContract() {
  await runInterviewStateMachineContract();
  await runInterviewActionsHttpContract();
  await runInterviewReadHttpContract();
  await runInterviewPersistenceBoundaryContract();
}

if (process.argv[1]?.endsWith('resume-lead-interview-contract.test.ts')) {
  void runResumeLeadInterviewContract().then(() => {
    console.log('resume lead interview contract passed');
  });
}
