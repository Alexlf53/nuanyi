import {
  AdminApplicationLeadQueryDto,
  EnterpriseCandidateQueryDto,
  EnterpriseApplicationQueryDto,
} from '@nuanyi/shared-kernel';
import {
  ApplicationLeadRecord,
  ApplicationRecord,
  InterviewReadFilter,
  InterviewReadModel,
} from './resume-lead.contracts';
import {
  attachInterviewStatusHistoryOperatorNames,
  attachLeadFollowOperatorNames,
  applicationLeadReadPrismaInclude,
  applicationLeadReadPrismaOrderBy,
  buildAdminApplicationLeadReadDetailWhere,
  buildAdminApplicationLeadReadWhere,
  buildAdminInterviewReadDetailWhere,
  buildAdminInterviewReadWhere,
  buildEnterpriseApplicationReadDetailWhere,
  buildEnterpriseApplicationReadWhere,
  buildEnterpriseCandidateReadWhere,
  buildCandidateApplicationReadDetailWhere,
  buildCandidateApplicationReadWhere,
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
import { resolvePersistenceMode, PersistenceMode } from '../../foundation/persistence/persistence-mode';

export const RESUME_LEAD_PRISMA_READ_REPOSITORY = Symbol('RESUME_LEAD_PRISMA_READ_REPOSITORY');

export type ResumeLeadPersistenceMode = PersistenceMode;

export interface ResumeLeadReadPaginationInput {
  page?: number | string;
  pageSize?: number | string;
}

export interface ResumeLeadReadPaginationPlan {
  skip: number;
  take: number;
  page: number;
  pageSize: number;
}

export interface ResumeLeadPrismaReadClient {
  application: {
    findMany(args: Record<string, unknown>): Promise<PrismaApplicationReadRowLike[]>;
    findFirst(args: Record<string, unknown>): Promise<PrismaApplicationReadRowLike | null>;
    count(args: Record<string, unknown>): Promise<number>;
    groupBy(args: Record<string, unknown>): Promise<Array<{ status?: string; userId?: string; _count: { _all: number } }>>;
  };
  interview: {
    findMany(args: Record<string, unknown>): Promise<PrismaInterviewReadRowLike[]>;
    findFirst(args: Record<string, unknown>): Promise<PrismaInterviewReadRowLike | null>;
    count(args: Record<string, unknown>): Promise<number>;
    groupBy(args: Record<string, unknown>): Promise<Array<{ status?: string; _count: { _all: number } }>>;
  };
  applicationLead: {
    findMany(args: Record<string, unknown>): Promise<PrismaApplicationLeadReadRowLike[]>;
    findFirst(args: Record<string, unknown>): Promise<PrismaApplicationLeadReadRowLike | null>;
    groupBy(args: Record<string, unknown>): Promise<Array<{ leadStatus?: string; companyId?: string; jobId?: string; _count: { _all: number } }>>;
  };
  authAccount: {
    findMany(args: Record<string, unknown>): Promise<Array<{ id: string; displayName: string | null }>>;
  };
  resumeAttachment?: {
    findFirst(args: Record<string, unknown>): Promise<{
      id: string;
      userId: string;
      fileName: string;
      fileType: string;
      fileSize: number;
      fileUrl: string;
      uploadedAt: string | Date;
      application: {
        companyId: string;
      } | null;
    } | null>;
  };
}

export interface ResumeLeadPrismaReadRepositoryPort {
  listEnterpriseApplicationReadModels(companyId: string, filter: EnterpriseApplicationQueryDto): Promise<ApplicationRecord[]>;
  listEnterpriseCandidateReadPage(
    companyId: string,
    filter: EnterpriseCandidateQueryDto,
    pagination: ResumeLeadReadPaginationInput,
  ): Promise<{ items: ApplicationRecord[]; total: number }>;
  getEnterpriseCandidateReadModel(companyId: string, candidateId: string): Promise<ApplicationRecord | null>;
  hasCandidateReadModel(candidateId: string): Promise<boolean>;
  getEnterpriseApplicationReadModel(companyId: string, applicationId: string): Promise<ApplicationRecord | null>;
  hasApplicationReadModel(applicationId: string): Promise<boolean>;
  findCandidateApplicationForJob(userId: string, jobId: string): Promise<ApplicationRecord | null>;
  listCandidateApplicationReadModels(userId: string): Promise<ApplicationRecord[]>;
  listCandidateApplicationReadPage(
    userId: string,
    pagination: ResumeLeadReadPaginationInput,
    dateRange?: { startDate?: string; endDate?: string },
  ): Promise<{ items: ApplicationRecord[]; total: number }>;
  getCandidateApplicationReadModel(userId: string, applicationId: string): Promise<ApplicationRecord | null>;
  listEnterpriseInterviewReadModels(companyId: string, filter: InterviewReadFilter): Promise<InterviewReadModel[]>;
  listEnterpriseInterviewReadPage(
    companyId: string,
    filter: InterviewReadFilter,
    pagination: ResumeLeadReadPaginationInput,
  ): Promise<{ items: InterviewReadModel[]; total: number; statusCounts: Record<string, number> }>;
  getEnterpriseInterviewReadModel(companyId: string, interviewId: string): Promise<InterviewReadModel | null>;
  listCandidateInterviewReadModels(userId: string, filter: InterviewReadFilter): Promise<InterviewReadModel[]>;
  getCandidateInterviewReadModel(userId: string, interviewId: string): Promise<InterviewReadModel | null>;
  listAdminInterviewReadModels(filter: InterviewReadFilter): Promise<InterviewReadModel[]>;
  getAdminInterviewReadModel(interviewId: string): Promise<InterviewReadModel | null>;
  listAdminLeadReadModels(
    filter: AdminApplicationLeadQueryDto,
    now?: Date,
  ): Promise<Array<{ lead: ApplicationLeadRecord; application: ApplicationRecord }>>;
  countAdminLeadsByCompany(): Promise<Record<string, number>>;
  countAdminLeadsByJob(): Promise<Record<string, number>>;
  getAdminLeadReadModel(leadId: string): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord } | null>;
  getAdminLeadReadModelByApplicationId(applicationId: string): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord } | null>;
  countAdminLeadStatuses(): Promise<Record<string, number>>;
  countAdminInterviewStatuses(): Promise<Record<string, number>>;
  countEnterpriseApplicationStatuses(companyId: string): Promise<Record<string, number>>;
  countEnterpriseInterviewStatuses(companyId: string): Promise<Record<string, number>>;
  countEnterpriseInterviewsToday(companyId: string, start: Date, end: Date): Promise<number>;
  countEnterprisePlatformOverrides(companyId: string): Promise<number>;
  getEnterpriseResumeAttachment(companyId: string, attachmentId: string): Promise<{
    attachmentId: string;
    userId: string;
    fileName: string;
    fileType: string;
    fileSize: number;
    fileUrl: string;
    uploadedAt: string;
  } | null>;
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

  async listEnterpriseCandidateReadPage(
    companyId: string,
    filter: EnterpriseCandidateQueryDto,
    pagination: ResumeLeadReadPaginationInput,
  ): Promise<{ items: ApplicationRecord[]; total: number }> {
    const where = buildEnterpriseCandidateReadWhere(companyId, filter);
    const { skip, take } = createResumeLeadReadPaginationPlan(pagination);
    const [rows, candidates] = await Promise.all([
      this.prisma.application.findMany({
        where,
        include: applicationReadPrismaInclude,
        orderBy: applicationReadPrismaOrderBy,
        distinct: ['userId'],
        skip,
        take,
      }),
      this.prisma.application.groupBy({ by: ['userId'], where, _count: { _all: true } }),
    ]);

    return { items: rows.map(mapPrismaApplicationReadRowToRecord), total: candidates.length };
  }

  async getEnterpriseCandidateReadModel(companyId: string, candidateId: string): Promise<ApplicationRecord | null> {
    const row = await this.prisma.application.findFirst({
      where: { companyId, userId: candidateId },
      include: applicationReadPrismaInclude,
      orderBy: applicationReadPrismaOrderBy,
    });

    return row ? mapPrismaApplicationReadRowToRecord(row) : null;
  }

  async hasCandidateReadModel(candidateId: string): Promise<boolean> {
    return (await this.prisma.application.count({ where: { userId: candidateId } })) > 0;
  }

  async getEnterpriseApplicationReadModel(companyId: string, applicationId: string): Promise<ApplicationRecord | null> {
    const row = await this.prisma.application.findFirst({
      where: buildEnterpriseApplicationReadDetailWhere(companyId, applicationId),
      include: applicationReadPrismaInclude,
    });

    return row ? mapPrismaApplicationReadRowToRecord(row) : null;
  }

  async hasApplicationReadModel(applicationId: string): Promise<boolean> {
    return (await this.prisma.application.count({ where: { applicationId } })) > 0;
  }

  async findCandidateApplicationForJob(userId: string, jobId: string): Promise<ApplicationRecord | null> {
    const row = await this.prisma.application.findFirst({
      where: { userId, jobId },
      include: applicationReadPrismaInclude,
    });

    return row ? mapPrismaApplicationReadRowToRecord(row) : null;
  }

  async listCandidateApplicationReadModels(userId: string): Promise<ApplicationRecord[]> {
    const rows = await this.prisma.application.findMany({
      where: buildCandidateApplicationReadWhere(userId),
      include: applicationReadPrismaInclude,
      orderBy: applicationReadPrismaOrderBy,
    });

    return rows.map(mapPrismaApplicationReadRowToRecord);
  }

  async listCandidateApplicationReadPage(userId: string, pagination: ResumeLeadReadPaginationInput, dateRange = {}) {
    const where = buildCandidateApplicationReadWhere(userId, dateRange);
    const { skip, take } = createResumeLeadReadPaginationPlan(pagination);
    const [rows, total] = await Promise.all([
      this.prisma.application.findMany({
        where,
        include: applicationReadPrismaInclude,
        orderBy: applicationReadPrismaOrderBy,
        skip,
        take,
      }),
      this.prisma.application.count({ where }),
    ]);

    return { items: rows.map(mapPrismaApplicationReadRowToRecord), total };
  }

  async getCandidateApplicationReadModel(userId: string, applicationId: string): Promise<ApplicationRecord | null> {
    const row = await this.prisma.application.findFirst({
      where: buildCandidateApplicationReadDetailWhere(userId, applicationId),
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

    return this.mapInterviewReadRows(rows);
  }

  async listEnterpriseInterviewReadPage(
    companyId: string,
    filter: InterviewReadFilter,
    pagination: ResumeLeadReadPaginationInput,
  ) {
    const where = buildEnterpriseInterviewReadWhere(companyId, filter);
    const statusCountsWhere = buildEnterpriseInterviewReadWhere(companyId, {
      ...filter,
      status: undefined,
      statusGroup: undefined,
    });
    const { skip, take } = createResumeLeadReadPaginationPlan(pagination);
    const [rows, total, statusRows] = await Promise.all([
      this.prisma.interview.findMany({
        where,
        include: interviewReadPrismaInclude,
        orderBy: interviewReadPrismaOrderBy,
        skip,
        take,
      }),
      this.prisma.interview.count({ where }),
      this.prisma.interview.groupBy({
        by: ['status'],
        where: statusCountsWhere,
        _count: { _all: true },
      }),
    ]);

    return {
      items: await this.mapInterviewReadRows(rows),
      total,
      statusCounts: Object.fromEntries(statusRows.flatMap((row) => row.status ? [[row.status, row._count._all]] : [])),
    };
  }

  async getEnterpriseInterviewReadModel(companyId: string, interviewId: string): Promise<InterviewReadModel | null> {
    const row = await this.prisma.interview.findFirst({
      where: buildEnterpriseInterviewReadDetailWhere(companyId, interviewId),
      include: interviewReadPrismaInclude,
    });

    return row ? (await this.mapInterviewReadRows([row]))[0] ?? null : null;
  }

  async listCandidateInterviewReadModels(userId: string, filter: InterviewReadFilter): Promise<InterviewReadModel[]> {
    const rows = await this.prisma.interview.findMany({
      where: buildCandidateInterviewReadWhere(userId, filter),
      include: interviewReadPrismaInclude,
      orderBy: interviewReadPrismaOrderBy,
    });

    return this.mapInterviewReadRows(rows);
  }

  async getCandidateInterviewReadModel(userId: string, interviewId: string): Promise<InterviewReadModel | null> {
    const row = await this.prisma.interview.findFirst({
      where: buildCandidateInterviewReadDetailWhere(userId, interviewId),
      include: interviewReadPrismaInclude,
    });

    return row ? (await this.mapInterviewReadRows([row]))[0] ?? null : null;
  }

  async listAdminInterviewReadModels(filter: InterviewReadFilter): Promise<InterviewReadModel[]> {
    const rows = await this.prisma.interview.findMany({
      where: buildAdminInterviewReadWhere(filter),
      include: interviewReadPrismaInclude,
      orderBy: interviewReadPrismaOrderBy,
    });

    return this.mapInterviewReadRows(rows);
  }

  async getAdminInterviewReadModel(interviewId: string): Promise<InterviewReadModel | null> {
    const row = await this.prisma.interview.findFirst({
      where: buildAdminInterviewReadDetailWhere(interviewId),
      include: interviewReadPrismaInclude,
    });

    return row ? (await this.mapInterviewReadRows([row]))[0] ?? null : null;
  }

  async listAdminLeadReadModels(
    filter: AdminApplicationLeadQueryDto,
    now = new Date(),
  ): Promise<Array<{ lead: ApplicationLeadRecord; application: ApplicationRecord }>> {
    const rows = await this.prisma.applicationLead.findMany({
      where: buildAdminApplicationLeadReadWhere(filter, now),
      include: applicationLeadReadPrismaInclude,
      orderBy: applicationLeadReadPrismaOrderBy,
    });

    return this.mapAdminLeadReadRows(rows);
  }

  async countAdminLeadsByCompany(): Promise<Record<string, number>> {
    const rows = await this.prisma.applicationLead.groupBy({ by: ['companyId'], _count: { _all: true } });
    return Object.fromEntries(rows.flatMap((row) => row.companyId ? [[row.companyId, row._count._all] as const] : []));
  }

  async countAdminLeadsByJob(): Promise<Record<string, number>> {
    const rows = await this.prisma.applicationLead.groupBy({ by: ['jobId'], _count: { _all: true } });
    return Object.fromEntries(rows.flatMap((row) => row.jobId ? [[row.jobId, row._count._all] as const] : []));
  }

  async getAdminLeadReadModel(leadId: string): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord } | null> {
    const row = await this.prisma.applicationLead.findFirst({
      where: buildAdminApplicationLeadReadDetailWhere(leadId),
      include: applicationLeadReadPrismaInclude,
    });

    return row ? (await this.mapAdminLeadReadRows([row]))[0] ?? null : null;
  }

  async getAdminLeadReadModelByApplicationId(applicationId: string): Promise<{ lead: ApplicationLeadRecord; application: ApplicationRecord } | null> {
    const row = await this.prisma.applicationLead.findFirst({
      where: { applicationId },
      include: applicationLeadReadPrismaInclude,
    });

    return row ? (await this.mapAdminLeadReadRows([row]))[0] ?? null : null;
  }

  async countAdminLeadStatuses(): Promise<Record<string, number>> {
    const rows = await this.prisma.applicationLead.groupBy({ by: ['leadStatus'], _count: { _all: true } });
    return Object.fromEntries(rows.flatMap((row) => row.leadStatus ? [[row.leadStatus, row._count._all] as const] : []));
  }

  async countAdminInterviewStatuses(): Promise<Record<string, number>> {
    const rows = await this.prisma.interview.groupBy({ by: ['status'], _count: { _all: true } });
    return Object.fromEntries(rows.flatMap((row) => row.status ? [[row.status, row._count._all] as const] : []));
  }

  async countEnterpriseApplicationStatuses(companyId: string): Promise<Record<string, number>> {
    const rows = await this.prisma.application.groupBy({ by: ['status'], where: { companyId }, _count: { _all: true } });
    return Object.fromEntries(rows.flatMap((row) => row.status ? [[row.status, row._count._all] as const] : []));
  }

  async countEnterpriseInterviewStatuses(companyId: string): Promise<Record<string, number>> {
    const rows = await this.prisma.interview.groupBy({ by: ['status'], where: { application: { companyId } }, _count: { _all: true } });
    return Object.fromEntries(rows.flatMap((row) => row.status ? [[row.status, row._count._all] as const] : []));
  }

  countEnterpriseInterviewsToday(companyId: string, start: Date, end: Date): Promise<number> {
    return this.prisma.interview.count({ where: { application: { companyId }, interviewTime: { gte: start, lt: end } } });
  }

  countEnterprisePlatformOverrides(companyId: string): Promise<number> {
    return this.prisma.application.count({
      where: {
        companyId,
        OR: [{ statusSource: 'platform' }, { statusHistory: { some: { sourceType: 'platform' } } }],
      },
    });
  }

  private async mapAdminLeadReadRows(rows: PrismaApplicationLeadReadRowLike[]) {
    const operatorIds = [...new Set(rows.flatMap((row) => row.followRecords.map((record) => record.operatorId)))];
    const accounts = await this.prisma.authAccount.findMany({
      where: { id: { in: operatorIds }, surface: 'admin' },
      select: { id: true, displayName: true },
    });
    const operatorNames = new Map(
      accounts.flatMap((account) => account.displayName ? [[account.id, account.displayName] as const] : []),
    );

    return rows.map((row) => attachLeadFollowOperatorNames(mapPrismaApplicationLeadReadRowToReadModel(row), operatorNames));
  }

  private async mapInterviewReadRows(rows: PrismaInterviewReadRowLike[]): Promise<InterviewReadModel[]> {
    const operatorIds = [...new Set(rows.flatMap((row) => row.statusHistory.map((history) => history.operatorId).filter((id): id is string => Boolean(id && id !== 'system'))))];
    const accounts = await this.prisma.authAccount.findMany({
      where: { id: { in: operatorIds } },
      select: { id: true, displayName: true },
    });
    const operatorNames = new Map(accounts.flatMap((account) => account.displayName ? [[account.id, account.displayName] as const] : []));
    return rows.map((row) => attachInterviewStatusHistoryOperatorNames(mapPrismaInterviewReadRowToReadModel(row), operatorNames));
  }

  async getEnterpriseResumeAttachment(companyId: string, attachmentId: string) {
    const row = await this.prisma.resumeAttachment?.findFirst({
      where: {
        id: attachmentId,
        application: {
          companyId,
        },
      },
    });

    return row
      ? {
          attachmentId: row.id,
          userId: row.userId,
          fileName: row.fileName,
          fileType: row.fileType,
          fileSize: row.fileSize,
          fileUrl: row.fileUrl,
          uploadedAt: row.uploadedAt instanceof Date ? row.uploadedAt.toISOString() : row.uploadedAt,
        }
      : null;
  }
}

export function createResumeLeadReadRepositoryProvider(
  prisma: ResumeLeadPrismaReadClient | undefined,
): ResumeLeadPrismaReadRepositoryPort | null {
  return prisma ? new ResumeLeadPrismaReadRepository(prisma) : null;
}

export function createResumeLeadReadPaginationPlan(
  input: ResumeLeadReadPaginationInput,
): ResumeLeadReadPaginationPlan {
  const page = normalizePositiveInteger(input.page, 1);
  const pageSize = Math.min(100, normalizePositiveInteger(input.pageSize, 20));

  return {
    skip: (page - 1) * pageSize,
    take: pageSize,
    page,
    pageSize,
  };
}

export function resolveResumeLeadPersistenceMode(
  env: Record<string, string | undefined> = process.env,
): ResumeLeadPersistenceMode {
  return resolvePersistenceMode(env);
}

export function createResumeLeadReadRepositoryProviderFromUnknown(
  prisma: unknown,
): ResumeLeadPrismaReadRepositoryPort | null {
  return isResumeLeadPrismaReadClient(prisma) ? createResumeLeadReadRepositoryProvider(prisma) : null;
}

function normalizePositiveInteger(value: number | string | undefined, fallback: number): number {
  const numericValue = Number(value ?? fallback);

  return Number.isFinite(numericValue) && numericValue > 0 ? Math.floor(numericValue) : fallback;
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
    hasCountReadDelegate(candidate.application) &&
    hasCountReadDelegate(candidate.interview) &&
    hasReadDelegate(candidate.applicationLead) &&
    typeof (candidate.applicationLead as { groupBy?: unknown }).groupBy === 'function'
  );
}

function hasCountReadDelegate(value: unknown): value is ResumeLeadPrismaReadClient['application'] {
  return hasReadDelegate(value) && typeof (value as { count?: unknown }).count === 'function';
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
