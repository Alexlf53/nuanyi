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

export async function runResumeLeadMiniappApplicationContract() {
  runMiniappResumeContract();
  await runMiniappApplicationCreateContract();
}

if (process.argv[1]?.endsWith('resume-lead-miniapp-application-contract.test.ts')) {
  void runResumeLeadMiniappApplicationContract().then(() => {
    console.log('resume lead miniapp/application contract passed');
  });
}
