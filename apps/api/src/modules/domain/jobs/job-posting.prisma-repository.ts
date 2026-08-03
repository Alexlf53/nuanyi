import { randomUUID } from 'node:crypto';
import { Prisma } from '@prisma/client';
import {
  AuditType,
  getPublicJobDisabilityLevelUpperBound,
  getPublicJobSalaryRangeBounds,
  JobStatus,
  type JobPostingAuditStatusCountsDto,
  enterpriseJobPostingStatusGroupStatuses,
  type EnterpriseJobPostingStatusGroup,
  PublicJobSearchQueryDto,
  resumeEducationOptions,
  resumeWorkYearsOptions,
} from '@nuanyi/shared-kernel';
import {
  JobPostingAuditHistoryEntry,
  JobPostingAuditTask,
  JobPostingRecord,
  PublishedJobPageInput,
} from './job-posting.contracts';
import {
  createJobPrismaData,
  mapPrismaJobRowToJobPostingRecord,
  PrismaJobRowLike,
} from './job-posting.prisma-mapper';

export const JOB_POSTING_PRISMA_REPOSITORY = Symbol('JOB_POSTING_PRISMA_REPOSITORY');

export interface PrismaJobAuditTaskRowLike {
  id: string;
  auditType: string;
  jobId: string;
  jobGroupId: string;
  companyId: string;
  companyName: string;
  title: string;
  status: string;
  rejectReason: string | null;
  submittedAt: Date;
  reviewedAt: Date | null;
  reviewerId: string | null;
  latestUpdatedAt: Date;
  createdAt: Date;
  updatedAt: Date;
}

export interface PrismaJobAuditHistoryRowLike {
  auditTaskId: string;
  jobId: string;
  fromStatus: string | null;
  toStatus: string;
  operation: string;
  operatorId: string | null;
  remark: string | null;
  createdAt: Date;
}

export interface JobPostingPrismaTransaction {
  job: {
    create(args: Record<string, unknown>): Promise<PrismaJobRowLike>;
    update(args: Record<string, unknown>): Promise<PrismaJobRowLike>;
  };
  jobAuditTask: {
    create(args: Record<string, unknown>): Promise<PrismaJobAuditTaskRowLike>;
    update(args: Record<string, unknown>): Promise<PrismaJobAuditTaskRowLike>;
  };
  jobAuditHistory: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
}

export interface JobPostingPrismaClient extends JobPostingPrismaTransaction {
  job: JobPostingPrismaTransaction['job'] & {
    findFirst(args: Record<string, unknown>): Promise<PrismaJobRowLike | null>;
    findMany(args: Record<string, unknown>): Promise<PrismaJobRowLike[]>;
    count(args: Record<string, unknown>): Promise<number>;
    groupBy(args: Record<string, unknown>): Promise<Array<{ status: string; _count: { _all: number } }>>;
  };
  jobAuditTask: JobPostingPrismaTransaction['jobAuditTask'] & {
    findFirst(args: Record<string, unknown>): Promise<PrismaJobAuditTaskRowLike | null>;
    findMany(args: Record<string, unknown>): Promise<PrismaJobAuditTaskRowLike[]>;
    count(args: Record<string, unknown>): Promise<number>;
    groupBy(args: Record<string, unknown>): Promise<Array<{ status: string; _count: { _all: number } }>>;
  };
  jobAuditHistory: JobPostingPrismaTransaction['jobAuditHistory'] & {
    findMany(args: Record<string, unknown>): Promise<PrismaJobAuditHistoryRowLike[]>;
  };
  $queryRaw<T = unknown>(query: Prisma.Sql): Promise<T>;
  $transaction<T>(callback: (tx: JobPostingPrismaTransaction) => Promise<T>): Promise<T>;
}

export interface JobPostingPrismaRepositoryPort {
  readonly productionReady: false;
  readonly auditTrailMode: 'seam';
  save(job: Omit<JobPostingRecord, 'jobId' | 'jobGroupId'>): Promise<JobPostingRecord>;
  update(job: JobPostingRecord): Promise<JobPostingRecord>;
  updateWithHistory(input: {
    job: JobPostingRecord;
    history: JobPostingAuditHistoryEntry;
  }): Promise<JobPostingRecord>;
  createAuditTask(job: JobPostingRecord): Promise<JobPostingRecord>;
  createAuditTaskWithHistory(input: {
    job: JobPostingRecord;
    history: Omit<JobPostingAuditHistoryEntry, 'auditTaskId' | 'jobId'>;
  }): Promise<JobPostingRecord>;
  findById(jobId: string): Promise<JobPostingRecord | null>;
  findByAuditTaskId(auditTaskId: string): Promise<JobPostingRecord | null>;
  findCurrentByAuditTaskId(auditTaskId: string): Promise<JobPostingRecord | null>;
  listByCompany(companyId: string): Promise<JobPostingRecord[]>;
  listByCompanyPage(input: { companyId: string; page: number; pageSize: number; status?: JobStatus; statusGroup?: EnterpriseJobPostingStatusGroup; keyword?: string }): Promise<{ items: JobPostingRecord[]; total: number; statusCounts: Record<JobStatus, number> }>;
  listPublished(): Promise<JobPostingRecord[]>;
  listPublishedPage(input: PublishedJobPageInput): Promise<{ items: JobPostingRecord[]; total: number }>;
  listAuditTasks(status?: JobStatus): Promise<JobPostingAuditTask[]>;
  listAuditTasksPage(input: { status?: JobStatus; keyword?: string; page: number; pageSize: number }): Promise<{ items: JobPostingAuditTask[]; total: number; statusCounts: JobPostingAuditStatusCountsDto }>;
  appendAuditHistory(entry: JobPostingAuditHistoryEntry): Promise<void>;
  listAuditHistory(auditTaskId: string): Promise<JobPostingAuditHistoryEntry[]>;
  listAuditHistoryByJobId(jobId: string): Promise<JobPostingAuditHistoryEntry[]>;
  delete(jobId: string): Promise<void>;
}

export class JobPostingPrismaRepository implements JobPostingPrismaRepositoryPort {
  readonly productionReady = false;
  readonly auditTrailMode = 'seam';

  constructor(private readonly prisma: JobPostingPrismaClient) {}

  async save(job: Omit<JobPostingRecord, 'jobId' | 'jobGroupId'>): Promise<JobPostingRecord> {
    const row = await this.prisma.job.create({
      data: createJobPrismaData({
        ...job,
        jobGroupId: `job-group-${randomUUID()}`,
      }),
    });

    return mapPrismaJobRowToJobPostingRecord(row);
  }

  async update(job: JobPostingRecord): Promise<JobPostingRecord> {
    const row = await this.prisma.job.update({
      where: { id: job.jobId },
      data: createJobPrismaData(job),
    });

    return mapPrismaJobRowToJobPostingRecord(row);
  }

  async updateWithHistory(input: {
    job: JobPostingRecord;
    history: JobPostingAuditHistoryEntry;
  }): Promise<JobPostingRecord> {
    const row = await this.prisma.$transaction(async (tx) => {
      const updated = await tx.job.update({
        where: { id: input.job.jobId },
        data: createJobPrismaData(input.job),
      });

      if (input.job.auditTaskId) {
        await tx.jobAuditTask.update({
          where: { id: input.job.auditTaskId },
          data: toAuditTaskUpdateData(input.job),
        });
      }

      await tx.jobAuditHistory.create({
        data: toAuditHistoryCreateData(input.history),
      });

      return updated;
    });

    return mapPrismaJobRowToJobPostingRecord(row);
  }

  async createAuditTask(job: JobPostingRecord): Promise<JobPostingRecord> {
    const auditTaskId = `job-posting-audit-${randomUUID()}`;
    const jobWithAuditTask: JobPostingRecord = {
      ...job,
      auditTaskId,
      auditType: AuditType.JobPosting,
    };

    const row = await this.prisma.$transaction(async (tx) => {
      await tx.jobAuditTask.create({
        data: toAuditTaskCreateData(jobWithAuditTask),
      });

      return tx.job.update({
        where: { id: job.jobId },
        data: createJobPrismaData(jobWithAuditTask),
      });
    });

    return mapPrismaJobRowToJobPostingRecord(row);
  }

  async createAuditTaskWithHistory(input: {
    job: JobPostingRecord;
    history: Omit<JobPostingAuditHistoryEntry, 'auditTaskId' | 'jobId'>;
  }): Promise<JobPostingRecord> {
    const auditTaskId = `job-posting-audit-${randomUUID()}`;
    const jobWithAuditTask: JobPostingRecord = {
      ...input.job,
      auditTaskId,
      auditType: AuditType.JobPosting,
    };

    const row = await this.prisma.$transaction(async (tx) => {
      await tx.jobAuditTask.create({
        data: toAuditTaskCreateData(jobWithAuditTask),
      });
      const updated = await tx.job.update({
        where: { id: input.job.jobId },
        data: createJobPrismaData(jobWithAuditTask),
      });
      await tx.jobAuditHistory.create({
        data: toAuditHistoryCreateData({
          ...input.history,
          auditTaskId,
          jobId: input.job.jobId,
        }),
      });

      return updated;
    });

    return mapPrismaJobRowToJobPostingRecord(row);
  }

  async findById(jobId: string): Promise<JobPostingRecord | null> {
    const row = await this.prisma.job.findFirst({
      where: visibleJobWhere({ id: jobId }),
    });

    return row ? mapPrismaJobRowToJobPostingRecord(row) : null;
  }

  async findByAuditTaskId(auditTaskId: string): Promise<JobPostingRecord | null> {
    const row = await this.prisma.job.findFirst({
      where: visibleJobWhere({ currentAuditTaskId: auditTaskId }),
    });

    return row ? mapPrismaJobRowToJobPostingRecord(row) : null;
  }

  async findCurrentByAuditTaskId(auditTaskId: string): Promise<JobPostingRecord | null> {
    return this.findByAuditTaskId(auditTaskId);
  }

  async listByCompany(companyId: string): Promise<JobPostingRecord[]> {
    const rows = await this.prisma.job.findMany({
      where: visibleJobWhere({ companyId }),
      orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }],
    });

    return rows.map(mapPrismaJobRowToJobPostingRecord);
  }

  async listByCompanyPage(input: { companyId: string; page: number; pageSize: number; status?: JobStatus; statusGroup?: EnterpriseJobPostingStatusGroup; keyword?: string }) {
    const baseWhere = createCompanyJobWhere({ companyId: input.companyId, keyword: input.keyword });
    const where = input.status
      ? { ...baseWhere, status: input.status }
      : input.statusGroup
        ? { ...baseWhere, status: { in: enterpriseJobPostingStatusGroupStatuses[input.statusGroup] } }
        : baseWhere;
    const [rows, total, statusRows] = await Promise.all([
      this.prisma.job.findMany({ where, orderBy: [{ updatedAt: 'desc' }, { id: 'desc' }], skip: (input.page - 1) * input.pageSize, take: input.pageSize }),
      this.prisma.job.count({ where }),
      this.prisma.job.groupBy({ by: ['status'], where: baseWhere, _count: { _all: true } }),
    ]);
    return { items: rows.map(mapPrismaJobRowToJobPostingRecord), total, statusCounts: toJobStatusCounts(statusRows) };
  }

  async listPublished(): Promise<JobPostingRecord[]> {
    const rows = await this.prisma.job.findMany({
      where: visibleJobWhere({
        status: JobStatus.Published,
        publishedAt: { not: null },
      }),
      orderBy: [{ publishedAt: 'desc' }, { id: 'asc' }],
    });

    return rows.map(mapPrismaJobRowToJobPostingRecord);
  }

  async listPublishedPage(input: PublishedJobPageInput) {
    if (input.sort === 'nearby') {
      return this.listPublishedNearbyPage(input);
    }
    if (input.sort === 'recommended') {
      return this.listPublishedRecommendedPage(input);
    }
    if (input.companyNature || input.companySize || input.currentExpectationTitle) {
      return this.listPublishedLatestPage(input);
    }
    const where = createPublishedJobWhere(input);
    const [rows, total] = await Promise.all([
      this.prisma.job.findMany({ where, orderBy: [{ publishedAt: 'desc' }, { id: 'asc' }], skip: (input.page - 1) * input.pageSize, take: input.pageSize }),
      this.prisma.job.count({ where }),
    ]);
    return { items: rows.map(mapPrismaJobRowToJobPostingRecord), total };
  }

  private async listPublishedLatestPage(input: PublishedJobPageInput) {
    const baseWhere = createPublishedRawWhere(input);
    const offset = (input.page - 1) * input.pageSize;
    const [rows, countRows] = await Promise.all([
      this.prisma.$queryRaw<PrismaJobRowLike[]>(Prisma.sql`
        SELECT job.* ${baseWhere}
        ORDER BY job."publishedAt" DESC, job."id" ASC
        LIMIT ${input.pageSize} OFFSET ${offset}
      `),
      this.prisma.$queryRaw<Array<{ total: bigint }>>(Prisma.sql`
        SELECT COUNT(*)::bigint AS total ${baseWhere}
      `),
    ]);
    return { items: rows.map(mapPrismaJobRowToJobPostingRecord), total: Number(countRows[0]?.total ?? 0) };
  }

  private async listPublishedNearbyPage(input: PublishedJobPageInput) {
    if (!input.viewerLocation) {
      throw new Error('Nearby public job search requires viewer location');
    }
    const baseWhere = createPublishedRawWhere(input, Prisma.sql`
      FROM "jobs" job
      WHERE job."deletedAt" IS NULL
        AND job."archivedAt" IS NULL
        AND job."status" = 'published'
        AND job."publishedAt" IS NOT NULL
        AND job."coordinateSystem" = 'BD-09'
        AND job."longitude" IS NOT NULL
        AND job."latitude" IS NOT NULL
        AND CAST(job."longitude" AS double precision) BETWEEN -180 AND 180
        AND CAST(job."latitude" AS double precision) BETWEEN -90 AND 90
    `);
    // MVP 当前在筛选结果内实时计算距离并使用 OFFSET 分页；尚未做空间索引、游标分页或预计算等排序性能优化。
    const distanceSql = createNearbyDistanceSql(input.viewerLocation.longitude, input.viewerLocation.latitude);
    const offset = (input.page - 1) * input.pageSize;
    const [rows, countRows] = await Promise.all([
      this.prisma.$queryRaw<Array<PrismaJobRowLike & { distance: number }>>(Prisma.sql`
        SELECT job.*, ${distanceSql} AS distance
        ${baseWhere}
        ORDER BY distance ASC, job."publishedAt" DESC, job."id" ASC
        LIMIT ${input.pageSize} OFFSET ${offset}
      `),
      this.prisma.$queryRaw<Array<{ total: bigint }>>(Prisma.sql`
        SELECT COUNT(*)::bigint AS total
        ${baseWhere}
      `),
    ]);
    return { items: rows.map(mapPrismaJobRowToJobPostingRecord), total: Number(countRows[0]?.total ?? 0) };
  }

  private async listPublishedRecommendedPage(input: PublishedJobPageInput) {
    if (!input.recommendationProfile) {
      return { items: [], total: 0 };
    }

    const baseWhere = createPublishedRawWhere(input, Prisma.sql`
      FROM "jobs" job
      LEFT JOIN "job_catalog_leaves" leaf ON leaf.id = job."jobCatalogLeafId"
      WHERE job."deletedAt" IS NULL
        AND job."archivedAt" IS NULL
        AND job."status" = 'published'
        AND job."publishedAt" IS NOT NULL
    `);
    const recommendationRelevanceSql = createRecommendationRelevanceSql(input.recommendationProfile);
    const recommendationScoreSql = createRecommendationTotalScoreSql(input.recommendationProfile);
    const offset = (input.page - 1) * input.pageSize;
    const [rows, countRows] = await Promise.all([
      this.prisma.$queryRaw<Array<PrismaJobRowLike & { recommendationScore: number }>>(Prisma.sql`
        SELECT job.*, leaf."level1Name" AS "jobCatalogLevel1Name", leaf."level2Name" AS "jobCatalogLevel2Name", ${recommendationScoreSql} AS "recommendationScore"
        ${baseWhere}
        ORDER BY ${recommendationRelevanceSql} ASC, "recommendationScore" DESC, job."publishedAt" DESC, job."id" ASC
        LIMIT ${input.pageSize} OFFSET ${offset}
      `),
      this.prisma.$queryRaw<Array<{ total: bigint }>>(Prisma.sql`
        SELECT COUNT(*)::bigint AS total
        ${baseWhere}
      `),
    ]);

    return { items: rows.map(mapPrismaJobRowToJobPostingRecord), total: Number(countRows[0]?.total ?? 0) };
  }

  async listAuditTasks(status?: JobStatus): Promise<JobPostingAuditTask[]> {
    const rows = await this.prisma.jobAuditTask.findMany({
      where: {
        auditType: AuditType.JobPosting,
        ...(status ? { status } : {}),
      },
      orderBy: [{ latestUpdatedAt: 'desc' }, { id: 'desc' }],
    });

    return rows.map(mapPrismaAuditTaskRow);
  }

  async listAuditTasksPage(input: { status?: JobStatus; keyword?: string; page: number; pageSize: number }) {
    const keyword = input.keyword?.trim();
    const baseWhere = {
      auditType: AuditType.JobPosting,
      ...(keyword ? { OR: [{ title: { contains: keyword, mode: 'insensitive' } }, { companyName: { contains: keyword, mode: 'insensitive' } }] } : {}),
    };
    const matchedStatuses = input.status === JobStatus.Approved
      ? [JobStatus.Approved, JobStatus.Published]
      : input.status ? [input.status] : undefined;
    const where = { ...baseWhere, ...(matchedStatuses ? { status: { in: matchedStatuses } } : {}) };
    const [rows, total, statusRows] = await Promise.all([
      this.prisma.jobAuditTask.findMany({ where, orderBy: [{ latestUpdatedAt: 'desc' }, { id: 'desc' }], skip: (input.page - 1) * input.pageSize, take: input.pageSize }),
      this.prisma.jobAuditTask.count({ where }),
      this.prisma.jobAuditTask.groupBy({ by: ['status'], where: baseWhere, _count: { _all: true } }),
    ]);
    return { items: rows.map(mapPrismaAuditTaskRow), total, statusCounts: toAuditStatusCounts(statusRows) };
  }

  async appendAuditHistory(entry: JobPostingAuditHistoryEntry): Promise<void> {
    await this.prisma.jobAuditHistory.create({
      data: toAuditHistoryCreateData(entry),
    });
  }

  async listAuditHistory(auditTaskId: string): Promise<JobPostingAuditHistoryEntry[]> {
    const rows = await this.prisma.jobAuditHistory.findMany({
      where: { auditTaskId },
      orderBy: [{ createdAt: 'asc' }, { jobId: 'asc' }],
    });

    return rows.map(mapPrismaAuditHistoryRow);
  }

  async listAuditHistoryByJobId(jobId: string): Promise<JobPostingAuditHistoryEntry[]> {
    const rows = await this.prisma.jobAuditHistory.findMany({
      where: { jobId },
      orderBy: [{ createdAt: 'asc' }, { auditTaskId: 'asc' }],
    });

    return rows.map(mapPrismaAuditHistoryRow);
  }

  async delete(jobId: string): Promise<void> {
    await this.prisma.job.update({
      where: { id: jobId },
      data: {
        deletedAt: new Date(),
      },
    });
  }
}

function toAuditStatusCounts(rows: Array<{ status: string; _count: { _all: number } }>): JobPostingAuditStatusCountsDto {
  const counts = new Map(rows.map((row) => [row.status, row._count._all]));
  const pendingAudit = counts.get(JobStatus.PendingAudit) ?? 0;
  const approved = (counts.get(JobStatus.Approved) ?? 0) + (counts.get(JobStatus.Published) ?? 0);
  const auditRejected = counts.get(JobStatus.AuditRejected) ?? 0;
  return { total: pendingAudit + approved + auditRejected, pending_audit: pendingAudit, approved, audit_rejected: auditRejected };
}

export function createJobPostingPrismaRepositoryProvider(
  prisma: JobPostingPrismaClient | undefined,
): JobPostingPrismaRepositoryPort | null {
  return prisma ? new JobPostingPrismaRepository(prisma) : null;
}

export function createJobPostingPrismaRepositoryProviderFromUnknown(
  prisma: unknown,
): JobPostingPrismaRepositoryPort | null {
  return isJobPostingPrismaClient(prisma) ? createJobPostingPrismaRepositoryProvider(prisma) : null;
}

function toAuditTaskCreateData(job: JobPostingRecord) {
  return {
    id: job.auditTaskId,
    auditType: AuditType.JobPosting,
    jobId: job.jobId,
    jobGroupId: job.jobGroupId,
    companyId: job.companyId,
    companyName: job.companyName,
    title: job.title,
    status: job.status,
    rejectReason: job.rejectReason ?? null,
    submittedAt: toRequiredDate(job.submittedAt ?? job.updatedAt),
    reviewedAt: toDateOrNull(job.reviewedAt),
    reviewerId: null,
    latestUpdatedAt: toRequiredDate(job.latestUpdatedAt),
    createdAt: toRequiredDate(job.updatedAt),
    updatedAt: toRequiredDate(job.updatedAt),
  };
}

function createNearbyDistanceSql(longitude: number, latitude: number) {
  return Prisma.sql`
    6371000 * 2 * ASIN(SQRT(
      POWER(SIN(RADIANS((CAST(job."latitude" AS double precision) - ${latitude}) / 2)), 2) +
      COS(RADIANS(${latitude})) *
      COS(RADIANS(CAST(job."latitude" AS double precision))) *
      POWER(SIN(RADIANS((CAST(job."longitude" AS double precision) - ${longitude}) / 2)), 2)
    ))
  `;
}

function createPublishedJobWhere(input: PublishedJobPageInput): Record<string, unknown> {
  const salaryBounds = input.salaryRange ? getPublicJobSalaryRangeBounds(input.salaryRange) : null;
  return visibleJobWhere({
    status: JobStatus.Published,
    publishedAt: { not: null },
    ...(input.city ? { city: input.city } : {}),
    ...(input.experienceRequirement ? { experienceRequirement: input.experienceRequirement } : {}),
    ...(input.educationRequirement ? { educationRequirement: input.educationRequirement } : {}),
    ...(input.keyword
      ? { OR: [{ title: { contains: input.keyword, mode: 'insensitive' } }, { companyName: { contains: input.keyword, mode: 'insensitive' } }] }
      : {}),
    ...(input.disabilityType ? { disabilityType: input.disabilityType } : {}),
    ...(input.disabilityLevel ? { disabilityLevel: { in: getDisabilityLevelsAtOrBelow(input.disabilityLevel) } } : {}),
    ...(salaryBounds ? {
      salaryMode: 'range',
      ...(salaryBounds.min != null ? { salaryMax: { gte: salaryBounds.min } } : {}),
      ...(salaryBounds.max != null ? { salaryMin: { lte: salaryBounds.max } } : {}),
    } : {}),
  });
}

function createPublishedRawWhere(input: PublishedJobPageInput, baseWhere?: Prisma.Sql) {
  const keywordFilter = input.keyword
    ? Prisma.sql`AND (job."title" ILIKE ${`%${input.keyword}%`} OR job."companyName" ILIKE ${`%${input.keyword}%`})`
    : Prisma.empty;
  const cityFilter = input.city ? Prisma.sql`AND job."city" = ${input.city}` : Prisma.empty;
  const experienceFilter = input.experienceRequirement
    ? Prisma.sql`AND job."experienceRequirement" = ${input.experienceRequirement}`
    : Prisma.empty;
  const educationFilter = input.educationRequirement
      ? Prisma.sql`AND job."educationRequirement" = ${input.educationRequirement}`
      : Prisma.empty;
  const salaryBounds = input.salaryRange ? getPublicJobSalaryRangeBounds(input.salaryRange) : null;
  const salaryFilter = salaryBounds
    ? Prisma.sql`AND job."salaryMode" = 'range'
      ${salaryBounds.min != null ? Prisma.sql`AND job."salaryMax" >= ${salaryBounds.min}` : Prisma.empty}
      ${salaryBounds.max != null ? Prisma.sql`AND job."salaryMin" <= ${salaryBounds.max}` : Prisma.empty}`
    : Prisma.empty;
  const companyFilter = createLatestApprovedCompanyProfileFilter(input);
  const disabilityTypeFilter = input.disabilityType ? Prisma.sql`AND job."disabilityType" = ${input.disabilityType}` : Prisma.empty;
  const disabilityLevelFilter = input.disabilityLevel
    ? Prisma.sql`AND job."disabilityLevel" = ANY(${createTextArraySql(getDisabilityLevelsAtOrBelow(input.disabilityLevel))})`
    : Prisma.empty;
  const normalizedCurrentExpectationTitle = input.currentExpectationTitle?.replace(/\s+/g, '');
  const currentExpectationTitleFilter = normalizedCurrentExpectationTitle
    ? Prisma.sql`AND REGEXP_REPLACE(job."title", '\\s+', '', 'g') LIKE ${`%${normalizedCurrentExpectationTitle}%`}`
    : Prisma.empty;

  return Prisma.sql`
    ${baseWhere ?? Prisma.sql`
      FROM "jobs" job
      WHERE job."deletedAt" IS NULL
        AND job."archivedAt" IS NULL
        AND job."status" = 'published'
        AND job."publishedAt" IS NOT NULL
    `}
      ${cityFilter}
      ${experienceFilter}
      ${educationFilter}
      ${keywordFilter}
      ${salaryFilter}
      ${companyFilter}
      ${disabilityTypeFilter}
      ${disabilityLevelFilter}
      ${currentExpectationTitleFilter}
  `;
}

function createLatestApprovedCompanyProfileFilter(input: Pick<PublishedJobPageInput, 'companyNature' | 'companySize'>): Prisma.Sql {
  if (!input.companyNature && !input.companySize) {
    return Prisma.empty;
  }

  const companyNatureSql = Prisma.sql`CASE profile."companyNature"
    WHEN '国有' THEN '国有' WHEN '国有企业' THEN '国有' WHEN '事业单位' THEN '国有'
    WHEN '私营' THEN '私营' WHEN '民营企业' THEN '私营' WHEN '个体工商户' THEN '私营'
    WHEN '外资' THEN '外资' WHEN '外资企业' THEN '外资'
    WHEN '集体' THEN '集体' WHEN '社会组织' THEN '集体'
    WHEN '混合所有制' THEN '混合所有制' WHEN '中外合资' THEN '混合所有制' WHEN '上市公司' THEN '混合所有制' WHEN '其他' THEN '混合所有制'
    ELSE NULL END`;
  const companySizeSql = Prisma.sql`CASE REPLACE(profile."companySize", ' ', '')
    WHEN '0-20人' THEN '0-20人' WHEN '20-99人' THEN '20-99人' WHEN '100-500人' THEN '100-500人'
    WHEN '500人-1000人' THEN '500人-1000人' WHEN '1000人以上' THEN '1000人以上'
    WHEN '100-499人' THEN '100-500人' WHEN '500-999人' THEN '500人-1000人'
    ELSE NULL END`;
  const natureFilter = input.companyNature ? Prisma.sql`AND ${companyNatureSql} = ${input.companyNature}` : Prisma.empty;
  const sizeFilter = input.companySize ? Prisma.sql`AND ${companySizeSql} = ${input.companySize}` : Prisma.empty;

  return Prisma.sql`AND EXISTS (
    SELECT 1
    FROM (
      SELECT DISTINCT ON (task."companyId") task."companyId", task."companyNature", task."companySize"
      FROM "company_onboarding_audit_tasks" task
      WHERE task."status" = 'approved'
      ORDER BY task."companyId" ASC, task."latestUpdatedAt" DESC, task."id" DESC
    ) profile
    WHERE profile."companyId" = job."companyId"
    ${natureFilter}
    ${sizeFilter}
  )`;
}

function getDisabilityLevelsAtOrBelow(disabilityLevel: NonNullable<PublicJobSearchQueryDto['disabilityLevel']>): string[] {
  return ['一级', '二级', '三级', '四级'].slice(0, getPublicJobDisabilityLevelUpperBound(disabilityLevel));
}

function createRecommendationTotalScoreSql(profile: NonNullable<PublishedJobPageInput['recommendationProfile']>) {
  const cityScoreSql = createRecommendationCityScoreSql(profile);
  const experienceScoreSql = createRecommendationExperienceScoreSql(profile);
  const educationScoreSql = createRecommendationEducationScoreSql(profile);
  const accessibilityScoreSql = createRecommendationAccessibilityScoreSql(profile);
  const recencyScoreSql = createRecommendationRecencyScoreSql();

  return Prisma.sql`(
    ${cityScoreSql} +
    ${experienceScoreSql} +
    ${educationScoreSql} +
    ${accessibilityScoreSql} +
    ${recencyScoreSql}
  )`;
}

function createRecommendationRelevanceSql(profile: NonNullable<PublishedJobPageInput['recommendationProfile']>) {
  return Prisma.sql`
    CASE
      WHEN job."jobCatalogLeafId" = ${profile.expectedJobCatalogLeafId} THEN 0
      WHEN REGEXP_REPLACE(job."title", '\\s+', '', 'g') = ${profile.expectedJobTitle.replace(/\s+/g, '')}
        OR REGEXP_REPLACE(job."title", '\\s+', '', 'g') LIKE ${`%${profile.expectedJobTitle.replace(/\s+/g, '')}%`}
        OR ${profile.expectedJobTitle.replace(/\s+/g, '')} LIKE '%' || REGEXP_REPLACE(job."title", '\\s+', '', 'g') || '%' THEN 1
      WHEN leaf."level1Name" = ${profile.expectedJobCatalogLevel1Name}
        AND leaf."level2Name" = ${profile.expectedJobCatalogLevel2Name} THEN 2
      WHEN leaf."level1Name" = ${profile.expectedJobCatalogLevel1Name} THEN 3
      ELSE 4
    END
  `;
}

function createRecommendationCityScoreSql(profile: NonNullable<PublishedJobPageInput['recommendationProfile']>) {
  const cityScore = profile.expectedCities.length > 0
    ? Prisma.sql`WHEN job."city" = ANY(${createTextArraySql(profile.expectedCities)}) THEN 20`
    : Prisma.empty;
  const provinceScore = profile.expectedProvinces.length > 0
    ? Prisma.sql`WHEN job."province" = ANY(${createTextArraySql(profile.expectedProvinces)}) THEN 8`
    : Prisma.empty;

  return Prisma.sql`
    CASE
      ${cityScore}
      ${provinceScore}
      ELSE 0
    END
  `;
}

function createRecommendationExperienceScoreSql(profile: NonNullable<PublishedJobPageInput['recommendationProfile']>) {
  const candidateRank = profile.workYears ? resumeWorkYearsOptions.indexOf(profile.workYears) : -1;
  const jobRankSql = createOptionRankSql('job."experienceRequirement"', resumeWorkYearsOptions);

  return Prisma.sql`
    CASE
      WHEN job."experienceRequirement" = '不限' THEN 6
      ${candidateRank >= 0 ? Prisma.sql`WHEN ${jobRankSql} IS NOT NULL AND ${candidateRank} >= ${jobRankSql} THEN 10` : Prisma.empty}
      ELSE 0
    END
  `;
}

function createRecommendationEducationScoreSql(profile: NonNullable<PublishedJobPageInput['recommendationProfile']>) {
  const candidateRank = profile.highestEducation ? resumeEducationOptions.indexOf(profile.highestEducation) : -1;
  const jobRankSql = createOptionRankSql('job."educationRequirement"', resumeEducationOptions);

  return Prisma.sql`
    CASE
      WHEN job."educationRequirement" = '不限' THEN 6
      ${candidateRank >= 0 ? Prisma.sql`WHEN ${jobRankSql} IS NOT NULL AND ${candidateRank} >= ${jobRankSql} THEN 10` : Prisma.empty}
      ELSE 0
    END
  `;
}

function createRecommendationAccessibilityScoreSql(profile: NonNullable<PublishedJobPageInput['recommendationProfile']>) {
  if (profile.accessibilityTags.length === 0) {
    return Prisma.sql`0`;
  }

  const expectedTagsSql = createTextArraySql(profile.accessibilityTags);
  const jobTagsSql = Prisma.sql`COALESCE(job."accessibilityTags"::jsonb, '[]'::jsonb)`;

  return Prisma.sql`
    CASE
      WHEN NOT EXISTS (
        SELECT 1
        FROM unnest(${expectedTagsSql}) AS expected(tag)
      ) THEN 0
      WHEN NOT EXISTS (
        SELECT 1
        FROM unnest(${expectedTagsSql}) AS expected(tag)
        WHERE NOT (${jobTagsSql} ? expected.tag)
      ) THEN 10
      WHEN EXISTS (
        SELECT 1
        FROM unnest(${expectedTagsSql}) AS expected(tag)
        WHERE ${jobTagsSql} ? expected.tag
      ) THEN 5
      ELSE 0
    END
  `;
}

function createRecommendationRecencyScoreSql() {
  return Prisma.sql`
    CASE
      WHEN job."publishedAt" >= CURRENT_TIMESTAMP - INTERVAL '3 days' THEN 10
      WHEN job."publishedAt" >= CURRENT_TIMESTAMP - INTERVAL '7 days' THEN 8
      WHEN job."publishedAt" >= CURRENT_TIMESTAMP - INTERVAL '14 days' THEN 5
      WHEN job."publishedAt" >= CURRENT_TIMESTAMP - INTERVAL '30 days' THEN 2
      ELSE 0
    END
  `;
}

function createOptionRankSql(column: string, options: readonly string[]) {
  const cases = options.map((option, index) => Prisma.sql`WHEN ${Prisma.raw(column)} = ${option} THEN ${index}`);
  return Prisma.sql`CASE ${Prisma.join(cases, ' ')} ELSE NULL END`;
}

function createTextArraySql(values: readonly string[]) {
  if (values.length === 0) {
    return Prisma.sql`ARRAY[]::text[]`;
  }

  return Prisma.sql`ARRAY[${Prisma.join(values)}]::text[]`;
}

function toAuditTaskUpdateData(job: JobPostingRecord) {
  return {
    jobGroupId: job.jobGroupId,
    companyId: job.companyId,
    companyName: job.companyName,
    title: job.title,
    status: job.status,
    rejectReason: job.rejectReason ?? null,
    submittedAt: toRequiredDate(job.submittedAt ?? job.updatedAt),
    reviewedAt: toDateOrNull(job.reviewedAt),
    reviewerId: job.status === JobStatus.Approved || job.status === JobStatus.AuditRejected
      ? job.publisherAccountId ?? null
      : null,
    latestUpdatedAt: toRequiredDate(job.latestUpdatedAt),
    updatedAt: toRequiredDate(job.updatedAt),
  };
}

function toAuditHistoryCreateData(entry: JobPostingAuditHistoryEntry) {
  return {
    auditTaskId: entry.auditTaskId,
    jobId: entry.jobId,
    fromStatus: entry.fromStatus,
    toStatus: entry.toStatus,
    operation: entry.operation,
    operatorId: entry.operatorId,
    remark: entry.remark,
    createdAt: new Date(entry.time),
  };
}

function mapPrismaAuditTaskRow(row: PrismaJobAuditTaskRowLike): JobPostingAuditTask {
  return {
    auditTaskId: row.id,
    auditType: AuditType.JobPosting,
    jobId: row.jobId,
    jobGroupId: row.jobGroupId,
    companyId: row.companyId,
    companyName: row.companyName,
    title: row.title,
    salaryMode: 'range',
    salaryRange: null,
    salaryMin: null,
    salaryMax: null,
    salaryMonths: null,
    status: (row.status === JobStatus.Published ? JobStatus.Approved : row.status) as JobPostingAuditTask['status'],
    submittedAt: row.submittedAt.toISOString(),
    latestUpdatedAt: row.latestUpdatedAt.toISOString(),
    reviewedAt: row.reviewedAt?.toISOString(),
    rejectReason: row.rejectReason,
  };
}

function mapPrismaAuditHistoryRow(row: PrismaJobAuditHistoryRowLike): JobPostingAuditHistoryEntry {
  return {
    auditTaskId: row.auditTaskId,
    jobId: row.jobId,
    fromStatus: row.fromStatus as JobStatus | null,
    toStatus: row.toStatus as JobStatus,
    operation: row.operation as JobPostingAuditHistoryEntry['operation'],
    operatorId: row.operatorId,
    remark: row.remark,
    time: row.createdAt.toISOString(),
  };
}

function visibleJobWhere(where: Record<string, unknown>): Record<string, unknown> {
  return {
    ...where,
    deletedAt: null,
    archivedAt: null,
  };
}

function createCompanyJobWhere(input: { companyId: string; keyword?: string }): Record<string, unknown> {
  return visibleJobWhere({
    companyId: input.companyId,
    ...(input.keyword ? {
      OR: [
        { title: { contains: input.keyword, mode: 'insensitive' } },
        { standardJobName: { contains: input.keyword, mode: 'insensitive' } },
      ],
    } : {}),
  });
}

function toJobStatusCounts(rows: Array<{ status: string; _count: { _all: number } }>): Record<JobStatus, number> {
  const counts: Record<JobStatus, number> = {
    [JobStatus.Draft]: 0,
    [JobStatus.PendingAudit]: 0,
    [JobStatus.AuditRejected]: 0,
    [JobStatus.Approved]: 0,
    [JobStatus.Published]: 0,
    [JobStatus.Offline]: 0,
  };
  for (const row of rows) {
    if (Object.values(JobStatus).includes(row.status as JobStatus)) counts[row.status as JobStatus] = row._count._all;
  }
  return counts;
}

function toDateOrNull(value: string | undefined): Date | null {
  return value ? new Date(value) : null;
}

function toRequiredDate(value: string): Date {
  return new Date(value);
}

function isJobPostingPrismaClient(value: unknown): value is JobPostingPrismaClient {
  const candidate = value as Partial<JobPostingPrismaClient> | undefined;

  return Boolean(
    candidate &&
      typeof candidate.$transaction === 'function' &&
      candidate.job &&
      typeof candidate.job.create === 'function' &&
      typeof candidate.job.update === 'function' &&
      typeof candidate.job.findFirst === 'function' &&
      typeof candidate.job.findMany === 'function' &&
      typeof candidate.job.count === 'function' &&
      typeof candidate.job.groupBy === 'function' &&
      candidate.jobAuditTask &&
      typeof candidate.jobAuditTask.create === 'function' &&
      typeof candidate.jobAuditTask.update === 'function' &&
      typeof candidate.jobAuditTask.findFirst === 'function' &&
      typeof candidate.jobAuditTask.findMany === 'function' &&
      typeof candidate.jobAuditTask.count === 'function' &&
      candidate.jobAuditHistory &&
      typeof candidate.jobAuditHistory.create === 'function' &&
      typeof candidate.jobAuditHistory.findMany === 'function',
  );
}
