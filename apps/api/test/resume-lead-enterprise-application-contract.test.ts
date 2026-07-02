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

export async function runResumeLeadEnterpriseApplicationContract() {
  await runEnterpriseApplicationsContract();
  await runEnterpriseApplicationActionsContract();
}

if (process.argv[1]?.endsWith('resume-lead-enterprise-application-contract.test.ts')) {
  void runResumeLeadEnterpriseApplicationContract().then(() => {
    console.log('resume lead enterprise application contract passed');
  });
}
