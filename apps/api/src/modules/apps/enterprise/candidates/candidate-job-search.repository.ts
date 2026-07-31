import { Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import type { JobCatalogRelevanceLevel } from '@nuanyi/shared-kernel';
import { PrismaService } from '../../../foundation/database/prisma.service';
import { parseCandidateProfileResume } from '../../../domain/applications/candidate-profile-resume.parser';
import type { ResumeRecord } from '../../../domain/applications/resume-lead.contracts';
import { getJobCatalogRelevanceLevel } from '../../../domain/jobs/public-job-recommendation';

type RelatedJobCatalogRelevanceLevel = Exclude<JobCatalogRelevanceLevel, 'unrelated'>;

export interface EnterpriseCandidateJobOptionRecord {
  jobId: string;
  title: string;
  jobCatalogLeafId: string;
  jobCatalogLevel1Name: string;
  jobCatalogLevel2Name: string;
  standardJobCode?: string;
  standardJobName?: string;
  updatedAt: string;
}

export interface EnterpriseCandidateJobMatchRow {
  candidateId: string;
  resume: ResumeRecord;
  updatedAt: string;
  matchScore: number;
  matchType: RelatedJobCatalogRelevanceLevel;
}

export type EnterpriseCandidateByJobDetailLookup =
  | { kind: 'not_found' }
  | { kind: 'not_matched' }
  | {
      kind: 'matched';
      resume: ResumeRecord;
      matchingJobs: Array<{
        jobId: string;
        title: string;
        matchType: RelatedJobCatalogRelevanceLevel;
      }>;
    };

interface CandidateJobSearchInput {
  companyId: string;
  activeJob: EnterpriseCandidateJobOptionRecord;
  keyword?: string;
  sort: 'match' | 'updated_at';
  page: number;
  pageSize: number;
}

@Injectable()
export class EnterpriseCandidateJobSearchRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async listPublishedJobs(companyId: string): Promise<EnterpriseCandidateJobOptionRecord[]> {
    const rows = await this.prisma.$queryRaw<Array<{
      id: string;
      title: string;
      jobCatalogLeafId: string;
      jobCatalogLevel1Name: string;
      jobCatalogLevel2Name: string;
      standardJobCode: string | null;
      standardJobName: string | null;
      latestUpdatedAt: Date;
    }>>(Prisma.sql`
      SELECT
        job.id,
        job.title,
        job."jobCatalogLeafId",
        leaf."level1Name" AS "jobCatalogLevel1Name",
        leaf."level2Name" AS "jobCatalogLevel2Name",
        job."standardJobCode",
        job."standardJobName",
        job."latestUpdatedAt"
      FROM jobs job
      JOIN "job_catalog_leaves" leaf ON leaf.id = job."jobCatalogLeafId"
      WHERE job."companyId" = ${companyId}
        AND job.status = 'published'
      ORDER BY job."latestUpdatedAt" DESC, job.id ASC
    `);

    return rows.map((row) => ({
      jobId: row.id,
      title: row.title,
      jobCatalogLeafId: row.jobCatalogLeafId,
      jobCatalogLevel1Name: row.jobCatalogLevel1Name,
      jobCatalogLevel2Name: row.jobCatalogLevel2Name,
      standardJobCode: row.standardJobCode ?? undefined,
      standardJobName: row.standardJobName ?? undefined,
      updatedAt: row.latestUpdatedAt.toISOString(),
    }));
  }

  async search(input: CandidateJobSearchInput): Promise<{ items: EnterpriseCandidateJobMatchRow[]; total: number }> {
    const relevance = createJobCatalogRelevanceSql(input.activeJob);
    const keywordFilter = buildKeywordFilter(input.keyword);
    const where = Prisma.sql`
      WHERE ${relevance} < 3
      ${keywordFilter === Prisma.empty ? Prisma.empty : Prisma.sql`AND ${keywordFilter}`}
    `;
    const candidateSet = createCandidateJobMatchSetSql(relevance, where);
    const matchScore = createJobCatalogMatchScoreSql(Prisma.raw('"relevanceRank"'));
    const order = input.sort === 'updated_at'
      ? Prisma.sql`"updatedAt" DESC, "candidateId" ASC`
      : Prisma.sql`${matchScore} DESC, "updatedAt" DESC, "candidateId" ASC`;

    const [rows, count] = await Promise.all([
      this.prisma.$queryRaw<Array<{
        candidateId: string;
        resume: ResumeRecord;
        updatedAt: Date;
        matchScore: number;
        candidateJobCatalogLeafId: string;
        candidateJobCatalogLevel1Name: string;
        candidateJobCatalogLevel2Name: string;
      }>>(Prisma.sql`
        ${candidateSet}
        SELECT
          "candidateId",
          resume,
          "updatedAt",
          ${matchScore} AS "matchScore",
          "candidateJobCatalogLeafId",
          "candidateJobCatalogLevel1Name",
          "candidateJobCatalogLevel2Name"
        FROM ranked_candidates
        WHERE "candidateRank" = 1
        ORDER BY ${order}
        OFFSET ${(input.page - 1) * input.pageSize}
        LIMIT ${input.pageSize}
      `),
      this.prisma.$queryRaw<Array<{ total: bigint }>>(Prisma.sql`
        ${candidateSet}
        SELECT COUNT(*)::bigint AS total
        FROM ranked_candidates
        WHERE "candidateRank" = 1
      `),
    ]);

    return {
      items: rows.map((row) => ({
        candidateId: row.candidateId,
        resume: row.resume,
        updatedAt: row.updatedAt.toISOString(),
        matchScore: Number(row.matchScore),
        matchType: getRelatedJobCatalogRelevanceLevel(row, input.activeJob),
      })),
      total: Number(count[0]?.total ?? 0),
    };
  }

  async findCandidateByPublishedJobMatch(
    companyId: string,
    candidateId: string,
  ): Promise<EnterpriseCandidateByJobDetailLookup> {
    const candidate = await this.prisma.candidateProfile.findUnique({
      where: { userId: candidateId },
      select: { resume: true, personalAdvantage: true },
    });
    if (!candidate) {
      return { kind: 'not_found' };
    }

    const matchingJobs = await this.findCandidateJobMatches(candidateId, await this.listPublishedJobs(companyId));
    if (matchingJobs.length === 0) {
      return { kind: 'not_matched' };
    }

    return {
      kind: 'matched',
      resume: parseCandidateProfileResume(candidate.resume, candidate.personalAdvantage),
      matchingJobs,
    };
  }

  private async findCandidateJobMatches(candidateId: string, jobs: EnterpriseCandidateJobOptionRecord[]) {
    if (jobs.length === 0) {
      return [];
    }

    const rows = await this.prisma.$queryRaw<Array<{
      jobId: string;
      title: string;
      jobCatalogLeafId: string;
      jobCatalogLevel1Name: string;
      jobCatalogLevel2Name: string;
      relevanceRank: number;
      candidateJobCatalogLeafId: string;
      candidateJobCatalogLevel1Name: string;
      candidateJobCatalogLevel2Name: string;
    }>>(Prisma.sql`
      SELECT DISTINCT ON ("jobId") *
      FROM (${Prisma.join(jobs.map((job) => {
      const relevance = createJobCatalogRelevanceSql(job);
      return Prisma.sql`
        SELECT
          ${job.jobId} AS "jobId",
          ${job.title} AS title,
          ${job.jobCatalogLeafId} AS "jobCatalogLeafId",
          ${job.jobCatalogLevel1Name} AS "jobCatalogLevel1Name",
          ${job.jobCatalogLevel2Name} AS "jobCatalogLevel2Name",
          ${relevance} AS "relevanceRank",
          expectation."jobCatalogLeafId" AS "candidateJobCatalogLeafId",
          leaf."level1Name" AS "candidateJobCatalogLevel1Name",
          leaf."level2Name" AS "candidateJobCatalogLevel2Name"
        FROM "miniapp_job_expectations" expectation
        JOIN "job_catalog_leaves" leaf ON leaf.id = expectation."jobCatalogLeafId"
        WHERE expectation."userId" = ${candidateId}
          AND expectation."isCurrent" = true
          AND ${relevance} < 3
      `;
      }), ' UNION ALL ')}) matching_jobs
      ORDER BY "jobId" ASC, "relevanceRank" ASC
    `);

    return rows.map((row) => ({
      jobId: row.jobId,
      title: row.title,
      matchType: getRelatedJobCatalogRelevanceLevel(row, row),
    }));
  }
}

function createJobCatalogRelevanceSql(job: EnterpriseCandidateJobOptionRecord) {
  return Prisma.sql`
    CASE
      WHEN expectation."jobCatalogLeafId" = ${job.jobCatalogLeafId} THEN 0
      WHEN leaf."level1Name" = ${job.jobCatalogLevel1Name}
        AND leaf."level2Name" = ${job.jobCatalogLevel2Name} THEN 1
      WHEN leaf."level1Name" = ${job.jobCatalogLevel1Name} THEN 2
      ELSE 3
    END
  `;
}

function createJobCatalogMatchScoreSql(relevance: Prisma.Sql) {
  return Prisma.sql`CASE ${relevance} WHEN 0 THEN 3 WHEN 1 THEN 2 WHEN 2 THEN 1 ELSE 0 END`;
}

function createCandidateJobMatchSetSql(relevance: Prisma.Sql, where: Prisma.Sql) {
  return Prisma.sql`
    WITH candidate_matches AS (
      SELECT
        cp."userId" AS "candidateId",
        cp.resume,
        cp."updatedAt" AS "updatedAt",
        expectation.id AS "expectationId",
        ${relevance} AS "relevanceRank",
        expectation."jobCatalogLeafId" AS "candidateJobCatalogLeafId",
        leaf."level1Name" AS "candidateJobCatalogLevel1Name",
        leaf."level2Name" AS "candidateJobCatalogLevel2Name"
      FROM candidate_profiles cp
      JOIN "miniapp_job_expectations" expectation ON expectation."userId" = cp."userId" AND expectation."isCurrent" = true
      JOIN "job_catalog_leaves" leaf ON leaf.id = expectation."jobCatalogLeafId"
      ${where}
    ), ranked_candidates AS (
      SELECT *, ROW_NUMBER() OVER (
        PARTITION BY "candidateId"
        ORDER BY "relevanceRank" ASC, "updatedAt" DESC, "expectationId" ASC
      ) AS "candidateRank"
      FROM candidate_matches
    )
  `;
}

function getRelatedJobCatalogRelevanceLevel(
  candidate: {
    candidateJobCatalogLeafId: string;
    candidateJobCatalogLevel1Name: string;
    candidateJobCatalogLevel2Name: string;
  },
  job: Pick<EnterpriseCandidateJobOptionRecord, 'jobCatalogLeafId' | 'jobCatalogLevel1Name' | 'jobCatalogLevel2Name'>,
): RelatedJobCatalogRelevanceLevel {
  const level = getJobCatalogRelevanceLevel(
    {
      jobCatalogLeafId: candidate.candidateJobCatalogLeafId,
      jobCatalogLevel1Name: candidate.candidateJobCatalogLevel1Name,
      jobCatalogLevel2Name: candidate.candidateJobCatalogLevel2Name,
    },
    {
      expectedJobCatalogLeafId: job.jobCatalogLeafId,
      expectedJobCatalogLevel1Name: job.jobCatalogLevel1Name,
      expectedJobCatalogLevel2Name: job.jobCatalogLevel2Name,
    },
  );
  if (level === 'unrelated') {
    throw new Error('Related candidate query returned an unrelated job catalog');
  }
  return level;
}

function buildKeywordFilter(keyword: string | undefined) {
  const normalized = keyword?.trim().toLowerCase();
  if (!normalized) {
    return Prisma.empty;
  }

  return Prisma.sql`
    (
      LOWER(COALESCE(cp.resume->'basicInfo'->>'name', '')) LIKE ${`%${normalized}%`}
      OR LOWER(COALESCE(cp.resume->'basicInfo'->>'mobile', '')) LIKE ${`%${normalized}%`}
      OR LOWER(COALESCE(cp.resume->'basicInfo'->>'highestEducation', '')) LIKE ${`%${normalized}%`}
      OR LOWER(COALESCE(cp.resume->'basicInfo'->>'workYears', '')) LIKE ${`%${normalized}%`}
      OR LOWER(COALESCE((cp.resume->'jobExpectations')::text, '')) LIKE ${`%${normalized}%`}
    )
  `;
}
