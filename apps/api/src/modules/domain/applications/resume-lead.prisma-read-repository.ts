import {
  AdminApplicationLeadQueryDto,
  EnterpriseApplicationQueryDto,
} from '@nuanyi/shared-kernel';
import {
  ApplicationLeadRecord,
  ApplicationRecord,
  InterviewReadFilter,
  InterviewReadModel,
} from './resume-lead.contracts';
import {
  applicationLeadReadPrismaInclude,
  applicationLeadReadPrismaOrderBy,
  buildAdminApplicationLeadReadDetailWhere,
  buildAdminApplicationLeadReadWhere,
  buildEnterpriseApplicationReadDetailWhere,
  buildEnterpriseApplicationReadWhere,
  buildCandidateInterviewReadDetailWhere,
  buildCandidateInterviewReadWhere,
  buildEnterpriseInterviewReadDetailWhere,
  buildEnterpriseInterviewReadWhere,
  applicationReadPrismaInclude,
  applicationReadPrismaOrderBy,
  interviewReadPrismaInclude,
  interviewReadPrismaOrderBy,
  mapPrismaApplicationLeadReadRowToReadModel,
  mapPrismaApplicationReadRowToRecord,
  mapPrismaInterviewReadRowToReadModel,
  PrismaApplicationReadRowLike,
  PrismaApplicationLeadReadRowLike,
  PrismaInterviewReadRowLike,
} from './resume-lead.prisma-mapper';

export const RESUME_LEAD_PRISMA_READ_REPOSITORY = Symbol('RESUME_LEAD_PRISMA_READ_REPOSITORY');

export interface ResumeLeadPrismaReadClient {
  application: {
    findMany(args: Record<string, unknown>): Promise<PrismaApplicationReadRowLike[]>;
    findFirst(args: Record<string, unknown>): Promise<PrismaApplicationReadRowLike | null>;
  };
  interview: {
    findMany(args: Record<string, unknown>): Promise<PrismaInterviewReadRowLike[]>;
    findFirst(args: Record<string, unknown>): Promise<PrismaInterviewReadRowLike | null>;
  };
  applicationLead: {
    findMany(args: Record<string, unknown>): Promise<PrismaApplicationLeadReadRowLike[]>;
    findFirst(args: Record<string, unknown>): Promise<PrismaApplicationLeadReadRowLike | null>;
  };
}

export interface ResumeLeadPrismaReadRepositoryPort {
  listEnterpriseApplicationReadModels(companyId: string, filter: EnterpriseApplicationQueryDto): Promise<ApplicationRecord[]>;
  getEnterpriseApplicationReadModel(companyId: string, applicationId: string): Promise<ApplicationRecord | null>;
  listEnterpriseInterviewReadModels(companyId: string, filter: InterviewReadFilter): Promise<InterviewReadModel[]>;
  getEnterpriseInterviewReadModel(companyId: string, interviewId: string): Promise<InterviewReadModel | null>;
  listCandidateInterviewReadModels(userId: string, filter: InterviewReadFilter): Promise<InterviewReadModel[]>;
  getCandidateInterviewReadModel(userId: string, interviewId: string): Promise<InterviewReadModel | null>;
  listAdminLeadReadModels(
    filter: AdminApplicationLeadQueryDto,
  ): Promise<Array<{ lead: ApplicationLeadRecord; application: ApplicationRecord }>>;
  getAdminLeadReadModel(leadId: string): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord } | null>;
}

export class ResumeLeadPrismaReadRepository implements ResumeLeadPrismaReadRepositoryPort {
  constructor(private readonly prisma: ResumeLeadPrismaReadClient) {}

  async listEnterpriseApplicationReadModels(
    companyId: string,
    filter: EnterpriseApplicationQueryDto,
  ): Promise<ApplicationRecord[]> {
    const rows = await this.prisma.application.findMany({
      where: buildEnterpriseApplicationReadWhere(companyId, filter),
      include: applicationReadPrismaInclude,
      orderBy: applicationReadPrismaOrderBy,
    });

    return rows.map(mapPrismaApplicationReadRowToRecord);
  }

  async getEnterpriseApplicationReadModel(companyId: string, applicationId: string): Promise<ApplicationRecord | null> {
    const row = await this.prisma.application.findFirst({
      where: buildEnterpriseApplicationReadDetailWhere(companyId, applicationId),
      include: applicationReadPrismaInclude,
    });

    return row ? mapPrismaApplicationReadRowToRecord(row) : null;
  }

  async listEnterpriseInterviewReadModels(
    companyId: string,
    filter: InterviewReadFilter,
  ): Promise<InterviewReadModel[]> {
    const rows = await this.prisma.interview.findMany({
      where: buildEnterpriseInterviewReadWhere(companyId, filter),
      include: interviewReadPrismaInclude,
      orderBy: interviewReadPrismaOrderBy,
    });

    return rows.map(mapPrismaInterviewReadRowToReadModel);
  }

  async getEnterpriseInterviewReadModel(companyId: string, interviewId: string): Promise<InterviewReadModel | null> {
    const row = await this.prisma.interview.findFirst({
      where: buildEnterpriseInterviewReadDetailWhere(companyId, interviewId),
      include: interviewReadPrismaInclude,
    });

    return row ? mapPrismaInterviewReadRowToReadModel(row) : null;
  }

  async listCandidateInterviewReadModels(userId: string, filter: InterviewReadFilter): Promise<InterviewReadModel[]> {
    const rows = await this.prisma.interview.findMany({
      where: buildCandidateInterviewReadWhere(userId, filter),
      include: interviewReadPrismaInclude,
      orderBy: interviewReadPrismaOrderBy,
    });

    return rows.map(mapPrismaInterviewReadRowToReadModel);
  }

  async getCandidateInterviewReadModel(userId: string, interviewId: string): Promise<InterviewReadModel | null> {
    const row = await this.prisma.interview.findFirst({
      where: buildCandidateInterviewReadDetailWhere(userId, interviewId),
      include: interviewReadPrismaInclude,
    });

    return row ? mapPrismaInterviewReadRowToReadModel(row) : null;
  }

  async listAdminLeadReadModels(
    filter: AdminApplicationLeadQueryDto,
  ): Promise<Array<{ lead: ApplicationLeadRecord; application: ApplicationRecord }>> {
    const rows = await this.prisma.applicationLead.findMany({
      where: buildAdminApplicationLeadReadWhere(filter),
      include: applicationLeadReadPrismaInclude,
      orderBy: applicationLeadReadPrismaOrderBy,
    });

    return rows.map(mapPrismaApplicationLeadReadRowToReadModel);
  }

  async getAdminLeadReadModel(leadId: string): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord } | null> {
    const row = await this.prisma.applicationLead.findFirst({
      where: buildAdminApplicationLeadReadDetailWhere(leadId),
      include: applicationLeadReadPrismaInclude,
    });

    return row ? mapPrismaApplicationLeadReadRowToReadModel(row) : null;
  }
}

export function createResumeLeadReadRepositoryProvider(
  prisma: ResumeLeadPrismaReadClient | undefined,
): ResumeLeadPrismaReadRepositoryPort | null {
  return prisma ? new ResumeLeadPrismaReadRepository(prisma) : null;
}

export function createResumeLeadReadRepositoryProviderFromUnknown(
  prisma: unknown,
): ResumeLeadPrismaReadRepositoryPort | null {
  return isResumeLeadPrismaReadClient(prisma) ? createResumeLeadReadRepositoryProvider(prisma) : null;
}

function isResumeLeadPrismaReadClient(value: unknown): value is ResumeLeadPrismaReadClient {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const candidate = value as {
    application?: unknown;
    interview?: unknown;
    applicationLead?: unknown;
  };

  return (
    hasReadDelegate(candidate.application) &&
    hasReadDelegate(candidate.interview) &&
    hasReadDelegate(candidate.applicationLead)
  );
}

function hasReadDelegate(value: unknown): value is {
  findMany(args: Record<string, unknown>): Promise<unknown[]>;
  findFirst(args: Record<string, unknown>): Promise<unknown | null>;
} {
  return (
    Boolean(value) &&
    typeof value === 'object' &&
    typeof (value as { findMany?: unknown }).findMany === 'function' &&
    typeof (value as { findFirst?: unknown }).findFirst === 'function'
  );
}
