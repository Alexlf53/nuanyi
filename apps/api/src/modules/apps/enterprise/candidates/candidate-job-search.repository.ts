import { Inject, Injectable } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { standardJobCatalogItems, type StandardJobCatalogItemDto } from '@nuanyi/shared-kernel';

import { PrismaService } from '../../../foundation/database/prisma.service';
import type { ResumeRecord } from '../../../domain/applications/resume-lead.contracts';

export interface EnterpriseCandidateJobOptionRecord {
  jobId: string;
  title: string;
  standardJobCode?: string;
  standardJobName?: string;
  updatedAt: string;
}

export interface EnterpriseCandidateJobMatchRow {
  candidateId: string;
  resume: ResumeRecord;
  updatedAt: string;
  matchScore: number;
  matchType: 'exact' | 'expanded';
  shortlisted: boolean;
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
        matchType: 'exact' | 'expanded';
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
    const rows = await this.prisma.job.findMany({
      where: { companyId, status: 'published' },
      orderBy: [{ latestUpdatedAt: 'desc' }, { id: 'asc' }],
      select: {
        id: true,
        title: true,
        standardJobCode: true,
        standardJobName: true,
        latestUpdatedAt: true,
      },
    });

    return rows.map((row) => ({
      jobId: row.id,
      title: row.title,
      standardJobCode: row.standardJobCode ?? undefined,
      standardJobName: row.standardJobName ?? undefined,
      updatedAt: row.latestUpdatedAt.toISOString(),
    }));
  }

  async search(input: CandidateJobSearchInput): Promise<{ items: EnterpriseCandidateJobMatchRow[]; total: number }> {
    const standardItem = findStandardJobItem(input.activeJob.standardJobCode, input.activeJob.standardJobName);
    const exactMatch = buildExactMatchCondition(input.activeJob.standardJobCode);
    const expandedMatch = buildExpandedMatchCondition(input.activeJob, standardItem);
    const keywordFilter = buildKeywordFilter(input.keyword);
    const matchScore = Prisma.sql`
      CASE
        WHEN ${exactMatch} THEN 2
        WHEN ${expandedMatch} THEN 1
        ELSE 0
      END
    `;
    const where = Prisma.sql`
      WHERE (${exactMatch} OR ${expandedMatch})
      ${keywordFilter === Prisma.empty ? Prisma.empty : Prisma.sql`AND ${keywordFilter}`}
    `;
    const order =
      input.sort === 'updated_at'
        ? Prisma.sql`cp."updatedAt" DESC, cp."userId" ASC`
        : Prisma.sql`${matchScore} DESC, cp."updatedAt" DESC, cp."userId" ASC`;

    const [rows, count] = await Promise.all([
      this.prisma.$queryRaw<Array<{
        candidateId: string;
        resume: ResumeRecord;
        updatedAt: Date;
        matchScore: number;
        shortlisted: boolean;
      }>>(
        Prisma.sql`
          SELECT
            cp."userId" AS "candidateId",
            cp.resume,
            cp."updatedAt" AS "updatedAt",
            ${matchScore} AS "matchScore",
            EXISTS (
              SELECT 1
              FROM enterprise_talent_shortlists ets
              WHERE ets."companyId" = ${input.companyId} AND ets."candidateId" = cp."userId"
            ) AS shortlisted
          FROM candidate_profiles cp
          ${where}
          ORDER BY ${order}
          OFFSET ${(input.page - 1) * input.pageSize}
          LIMIT ${input.pageSize}
        `,
      ),
      this.prisma.$queryRaw<Array<{ total: bigint }>>(
        Prisma.sql`
          SELECT COUNT(*)::bigint AS total
          FROM candidate_profiles cp
          ${where}
        `,
      ),
    ]);

    return {
      items: rows.map((row) => ({
        candidateId: row.candidateId,
        resume: row.resume,
        updatedAt: row.updatedAt.toISOString(),
        matchScore: Number(row.matchScore),
        matchType: Number(row.matchScore) >= 2 ? 'exact' : 'expanded',
        shortlisted: row.shortlisted,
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
      select: { resume: true },
    });
    if (!candidate) {
      return { kind: 'not_found' };
    }

    const jobs = await this.listPublishedJobs(companyId);
    const matchingJobs = await this.findCandidateJobMatches(candidateId, jobs);

    if (matchingJobs.length === 0) {
      return { kind: 'not_matched' };
    }

    return {
      kind: 'matched',
      resume: candidate.resume as unknown as ResumeRecord,
      matchingJobs,
    };
  }

  private async findCandidateJobMatches(
    candidateId: string,
    jobs: EnterpriseCandidateJobOptionRecord[],
  ) {
    if (jobs.length === 0) {
      return [];
    }

    const rows = await this.prisma.$queryRaw<Array<{
      jobId: string;
      title: string;
      matchScore: number;
    }>>(
      Prisma.sql`${Prisma.join(jobs.map((job) => {
        const standardItem = findStandardJobItem(job.standardJobCode, job.standardJobName);
        const exactMatch = buildExactMatchCondition(job.standardJobCode);
        const expandedMatch = buildExpandedMatchCondition(job, standardItem);

        return Prisma.sql`
          SELECT
            ${job.jobId} AS "jobId",
            ${job.title} AS title,
            CASE
              WHEN ${exactMatch} THEN 2
              WHEN ${expandedMatch} THEN 1
              ELSE 0
            END AS "matchScore"
          FROM candidate_profiles cp
          WHERE cp."userId" = ${candidateId}
        `;
      }), ' UNION ALL ')}`,
    );

    return rows
      .filter((row) => Number(row.matchScore) > 0)
      .map((row) => ({
        jobId: row.jobId,
        title: row.title,
        matchType: Number(row.matchScore) >= 2 ? 'exact' as const : 'expanded' as const,
      }));
  }
}

function findStandardJobItem(code: string | undefined, name: string | undefined): StandardJobCatalogItemDto | undefined {
  if (code) {
    const matched = standardJobCatalogItems.find((item) => item.code === code);
    if (matched) {
      return matched;
    }
  }

  if (!name) {
    return undefined;
  }

  return standardJobCatalogItems.find((item) => item.name === name);
}

function buildExactMatchCondition(standardJobCode: string | undefined) {
  if (!standardJobCode) {
    return Prisma.sql`FALSE`;
  }

  return Prisma.sql`
    EXISTS (
      SELECT 1
      FROM jsonb_array_elements(COALESCE(cp.resume->'jobExpectations', '[]'::jsonb)) item
      WHERE item->>'standardJobCode' = ${standardJobCode}
    )
  `;
}

function buildExpandedMatchCondition(
  activeJob: EnterpriseCandidateJobOptionRecord,
  standardItem: StandardJobCatalogItemDto | undefined,
) {
  const sameCategoryCodes = standardItem
    ? standardJobCatalogItems
      .filter((item) => item.category === standardItem.category)
      .map((item) => item.code)
    : [];
  const terms = [...new Set([
    activeJob.standardJobName?.trim(),
    activeJob.title.trim(),
    ...(standardItem?.aliases ?? []).map((item) => item.trim()),
  ].filter(Boolean) as string[])];
  const categoryCodeFilter = sameCategoryCodes.length
    ? Prisma.sql`item->>'standardJobCode' IN (${Prisma.join(sameCategoryCodes)})`
    : Prisma.sql`FALSE`;
  const titleAtoms = terms.map((term) => Prisma.sql`
    LOWER(TRIM(COALESCE(item->>'title', ''))) = LOWER(${term})
    OR LOWER(TRIM(COALESCE(item->>'title', ''))) LIKE ${`%${term.toLowerCase()}%`}
    OR LOWER(${term}) LIKE '%' || LOWER(TRIM(COALESCE(item->>'title', ''))) || '%'
  `);
  const titleFilter = titleAtoms.length ? Prisma.sql`(${Prisma.join(titleAtoms, ' OR ')})` : Prisma.sql`FALSE`;

  return Prisma.sql`
    EXISTS (
      SELECT 1
      FROM jsonb_array_elements(COALESCE(cp.resume->'jobExpectations', '[]'::jsonb)) item
      WHERE ${categoryCodeFilter} OR ${titleFilter}
    )
  `;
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
