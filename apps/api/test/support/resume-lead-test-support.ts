import assert from 'node:assert/strict';
import { existsSync, readdirSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import {
  ApplicationInterviewRecord,
  ApplicationLeadRecord,
  ApplicationRecord,
  InterviewReadModel,
} from '../../src/modules/domain/applications/resume-lead.contracts';
import { ResumeLeadDomainService } from '../../src/modules/domain/applications/resume-lead.domain-service';
import { ResumeLeadPrismaReadRepositoryPort } from '../../src/modules/domain/applications/resume-lead.prisma-read-repository';
import { ResumeLeadPrismaWriteRepositoryPort } from '../../src/modules/domain/applications/resume-lead.prisma-write-repository';
import { ResumeLeadRepository } from '../../src/modules/domain/applications/resume-lead.repository';
import { InProcessAuditLogWriter } from '../../src/modules/foundation/audit-log/audit-log-writer';

export function createDomain() {
  return new ResumeLeadDomainService(new ResumeLeadRepository(), null, null, new InProcessAuditLogWriter());
}

export function readWorkspaceFile(relativePath: string): string {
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

export function readWorkspaceDirectory(relativePath: string): string[] {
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

export function assertModelContains(schema: string, modelName: string, snippets: string[]) {
  const block = getPrismaModelBlock(schema, modelName);

  for (const snippet of snippets) {
    assert.equal(
      block.includes(snippet),
      true,
      `Expected Prisma model ${modelName} to include: ${snippet}`,
    );
  }
}

export class PrismaReadyReadBoundaryRepository extends ResumeLeadRepository {
  listInterviews(): ApplicationInterviewRecord[] {
    throw new Error('Domain interview read path must use scoped repository queries');
  }
}

export class RecordingReadRepository implements ResumeLeadPrismaReadRepositoryPort {
  readonly calls: string[] = [];

  constructor(
    private readonly fixtures: {
      application: ApplicationRecord;
      candidateApplications?: ApplicationRecord[];
      interviewModel: InterviewReadModel;
      candidateInterviewModels?: InterviewReadModel[];
      leadModel: { lead: ApplicationLeadRecord; application: ApplicationRecord };
    },
  ) {}

  async listEnterpriseApplicationReadModels(companyId: string): Promise<ApplicationRecord[]> {
    this.calls.push(`listEnterpriseApplicationReadModels:${companyId}`);

    return [this.fixtures.application];
  }

  async listEnterpriseCandidateReadPage(
    companyId: string,
    _filter: { keyword?: string },
    pagination: { page?: number | string; pageSize?: number | string },
  ): Promise<{ items: ApplicationRecord[]; total: number }> {
    this.calls.push(`listEnterpriseCandidateReadPage:${companyId}`);
    const items = this.fixtures.candidateApplications ?? [this.fixtures.application];
    const page = Number(pagination.page ?? 1);
    const pageSize = Number(pagination.pageSize ?? 20);
    const start = (page - 1) * pageSize;

    return { items: items.slice(start, start + pageSize), total: items.length };
  }

  async getEnterpriseCandidateReadModel(companyId: string, candidateId: string): Promise<ApplicationRecord | null> {
    this.calls.push(`getEnterpriseCandidateReadModel:${companyId}:${candidateId}`);
    return candidateId === 'missing-candidate' ? null : this.fixtures.application;
  }

  async hasCandidateReadModel(candidateId: string): Promise<boolean> {
    this.calls.push(`hasCandidateReadModel:${candidateId}`);
    return candidateId !== 'missing-candidate';
  }

  async getEnterpriseApplicationReadModel(companyId: string, applicationId: string): Promise<ApplicationRecord | null> {
    this.calls.push(`getEnterpriseApplicationReadModel:${companyId}:${applicationId}`);

    return applicationId === 'missing-application' ? null : this.fixtures.application;
  }

  async hasApplicationReadModel(applicationId: string): Promise<boolean> {
    this.calls.push(`hasApplicationReadModel:${applicationId}`);

    return applicationId !== 'missing-application';
  }

  async listCandidateApplicationReadModels(userId: string): Promise<ApplicationRecord[]> {
    this.calls.push(`listCandidateApplicationReadModels:${userId}`);

    return this.fixtures.candidateApplications ?? [this.fixtures.application];
  }

  async listCandidateApplicationReadPage(
    userId: string,
    pagination: { page?: number | string; pageSize?: number | string },
  ): Promise<{ items: ApplicationRecord[]; total: number }> {
    this.calls.push(`listCandidateApplicationReadPage:${userId}`);
    const items = this.fixtures.candidateApplications ?? [this.fixtures.application];
    const page = Number(pagination.page ?? 1);
    const pageSize = Number(pagination.pageSize ?? 20);
    const start = (page - 1) * pageSize;

    return { items: items.slice(start, start + pageSize), total: items.length };
  }

  async getCandidateApplicationReadModel(userId: string, applicationId: string): Promise<ApplicationRecord | null> {
    this.calls.push(`getCandidateApplicationReadModel:${userId}:${applicationId}`);

    return applicationId === 'missing-application' ? null : this.fixtures.application;
  }

  async listEnterpriseInterviewReadModels(companyId: string): Promise<InterviewReadModel[]> {
    this.calls.push(`listEnterpriseInterviewReadModels:${companyId}`);

    return [this.fixtures.interviewModel];
  }

  async listEnterpriseInterviewReadPage(
    companyId: string,
    filter: { method?: string; statusGroup?: string },
    _pagination: { page?: number | string; pageSize?: number | string },
  ): Promise<{ items: InterviewReadModel[]; total: number; statusCounts: Record<string, number> }> {
    this.calls.push(
      `listEnterpriseInterviewReadPage:${companyId}:${filter.method ?? ''}:${filter.statusGroup ?? ''}`,
    );

    return {
      items: [this.fixtures.interviewModel],
      total: 1,
      statusCounts: { [this.fixtures.interviewModel.interview.status]: 1 },
    };
  }

  async getEnterpriseInterviewReadModel(companyId: string, interviewId: string): Promise<InterviewReadModel | null> {
    this.calls.push(`getEnterpriseInterviewReadModel:${companyId}:${interviewId}`);

    return interviewId === 'missing-interview' ? null : this.fixtures.interviewModel;
  }

  async listCandidateInterviewReadModels(userId: string): Promise<InterviewReadModel[]> {
    this.calls.push(`listCandidateInterviewReadModels:${userId}`);

    return this.fixtures.candidateInterviewModels ?? [this.fixtures.interviewModel];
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

  async getAdminLeadReadModelByApplicationId(
    applicationId: string,
  ): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord } | null> {
    this.calls.push(`getAdminLeadReadModelByApplicationId:${applicationId}`);

    return applicationId === 'missing-application' ? null : this.fixtures.leadModel;
  }

  async getAdminInterviewReadModel(interviewId: string): Promise<InterviewReadModel | null> {
    this.calls.push(`getAdminInterviewReadModel:${interviewId}`);

    return interviewId === 'missing-interview' ? null : this.fixtures.interviewModel;
  }

  async getEnterpriseResumeAttachment(companyId: string, attachmentId: string) {
    this.calls.push(`getEnterpriseResumeAttachment:${companyId}:${attachmentId}`);

    return {
      attachmentId,
      userId: this.fixtures.application.userId,
      fileName: 'resume.pdf',
      fileType: 'application/pdf',
      fileSize: 1024,
      fileUrl: '/materials/dev/user-demo-1/resume.pdf',
      uploadedAt: '2026-07-01T00:00:00.000Z',
    };
  }
}

export class RecordingWriteRepository implements ResumeLeadPrismaWriteRepositoryPort {
  readonly calls: Array<{
    action:
      | 'createApplicationWithLead'
      | 'updateApplicationStatus'
      | 'inviteEnterpriseApplicationInterview'
      | 'updateInterviewStatus'
      | 'updateAdminLead'
      | 'writeUnifiedAdminLeadFollowup';
    application?: ApplicationRecord;
    lead?: ApplicationLeadRecord;
    interview?: ApplicationInterviewRecord;
    followRecord?: ApplicationLeadRecord['followRecords'][number];
  }> = [];

  async createApplicationWithLead(input: {
    application: ApplicationRecord;
    lead: ApplicationLeadRecord;
    afterPersist?: (result: { application: ApplicationRecord; lead: ApplicationLeadRecord }) => void;
  }): Promise<{ application: ApplicationRecord; lead: ApplicationLeadRecord }> {
    this.calls.push({ action: 'createApplicationWithLead', ...input });
    input.afterPersist?.({ application: input.application, lead: input.lead });

    return input;
  }

  async updateApplicationStatus(input: {
    application: ApplicationRecord;
    afterPersist?: (result: { application: ApplicationRecord }) => void;
  }): Promise<ApplicationRecord> {
    this.calls.push({ action: 'updateApplicationStatus', application: input.application });
    input.afterPersist?.({ application: input.application });

    return input.application;
  }

  async inviteEnterpriseApplicationInterview(input: {
    application: ApplicationRecord;
    interview: ApplicationInterviewRecord;
    afterPersist?: (result: { application: ApplicationRecord; interview: ApplicationInterviewRecord }) => void;
  }): Promise<{ application: ApplicationRecord; interview: ApplicationInterviewRecord }> {
    this.calls.push({
      action: 'inviteEnterpriseApplicationInterview',
      application: input.application,
      interview: input.interview,
    });
    input.afterPersist?.({ application: input.application, interview: input.interview });

    return input;
  }

  async updateInterviewStatus(input: { interview: ApplicationInterviewRecord }): Promise<ApplicationInterviewRecord> {
    this.calls.push({
      action: 'updateInterviewStatus',
      interview: input.interview,
    });

    return input.interview;
  }

  async updateAdminLead(input: {
    lead: ApplicationLeadRecord;
    followRecord?: ApplicationLeadRecord['followRecords'][number];
  }): Promise<ApplicationLeadRecord> {
    this.calls.push({
      action: 'updateAdminLead',
      lead: input.lead,
      followRecord: input.followRecord,
    });

    return input.lead;
  }

  async writeUnifiedAdminLeadFollowup(input: {
    application?: ApplicationRecord;
    lead: ApplicationLeadRecord;
    followRecord?: ApplicationLeadRecord['followRecords'][number];
    interview?: {
      mode: 'create' | 'update';
      record: ApplicationInterviewRecord;
    };
  }): Promise<{
    application?: ApplicationRecord;
    lead: ApplicationLeadRecord;
    interview?: ApplicationInterviewRecord;
  }> {
    this.calls.push({
      action: 'writeUnifiedAdminLeadFollowup',
      application: input.application,
      lead: input.lead,
      interview: input.interview?.record,
      followRecord: input.followRecord,
    });

    return {
      application: input.application,
      lead: input.lead,
      interview: input.interview?.record,
    };
  }
}
