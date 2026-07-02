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

export async function runResumeLeadAdminLeadsContract() {
  await runAdminApplicationLeadsContract();
  runAdminLeadStateMachineContract();
}

if (process.argv[1]?.endsWith('resume-lead-admin-leads-contract.test.ts')) {
  void runResumeLeadAdminLeadsContract().then(() => {
    console.log('resume lead admin leads contract passed');
  });
}
