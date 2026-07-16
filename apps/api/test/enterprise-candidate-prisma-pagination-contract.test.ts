import assert from 'node:assert/strict';

import { ApplicationStatus } from '@nuanyi/shared-kernel';

import {
  applicationReadPrismaInclude,
  applicationReadPrismaOrderBy,
  buildEnterpriseCandidateReadWhere,
  PrismaApplicationReadRowLike,
} from '../src/modules/domain/applications/resume-lead.prisma-mapper';
import {
  ResumeLeadPrismaReadClient,
  ResumeLeadPrismaReadRepository,
} from '../src/modules/domain/applications/resume-lead.prisma-read-repository';
import { readWorkspaceFile } from './support/resume-lead-test-support';

function createApplicationRow(input: { id: string; userId: string }): PrismaApplicationReadRowLike {
  const now = '2026-07-16T10:00:00.000Z';

  return {
    id: input.id,
    userId: input.userId,
    companyId: 'company-prisma-1',
    companyName: '暖益科技有限公司',
    jobId: `job-${input.id}`,
    jobGroupId: `job-group-${input.id}`,
    jobTitle: '客服专员',
    resumeSnapshotId: `resume-snapshot-${input.id}`,
    resumeSnapshot: {
      resumeId: `resume-${input.userId}`,
      userId: input.userId,
      basicInfo: {
        name: '秦小暖',
        mobile: '13700001111',
        gender: '女',
        birthMonth: '1992-03',
        highestEducation: '本科',
        workYears: '3-5年',
      },
      disabilityInfo: {
        disabilityType: '听力残疾',
        disabilityLevel: '三级',
        disabilityAuthStatus: 'approved',
      },
      jobExpectations: [{ expectationId: `expectation-${input.id}`, title: '客服专员', cities: ['杭州市'] }],
      experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
      accessibilityTags: [],
      attachments: [],
      completenessScore: 100,
      missingRequiredFields: [],
      updatedAt: now,
    },
    status: ApplicationStatus.InterviewInvited,
    statusSource: 'enterprise',
    sourceOperator: null,
    submittedAt: now,
    viewedAt: null,
    updatedAt: now,
    statusHistory: [],
  };
}

async function runEnterpriseCandidatePrismaPaginationContract() {
  const firstCandidate = createApplicationRow({ id: 'application-prisma-1', userId: 'user-prisma-1' });
  const secondCandidate = createApplicationRow({ id: 'application-prisma-3', userId: 'user-prisma-2' });
  const calls: Array<{ method: 'findMany' | 'groupBy'; args: Record<string, unknown> }> = [];
  const client: ResumeLeadPrismaReadClient = {
    application: {
      async findMany(args) {
        calls.push({ method: 'findMany', args });
        if (args.skip === 0) {
          return [firstCandidate];
        }
        if (args.skip === 1) {
          return [secondCandidate];
        }
        return [];
      },
      async findFirst() {
        return null;
      },
      async count() {
        return 0;
      },
      async groupBy(args) {
        calls.push({ method: 'groupBy', args });
        return [
          { userId: 'user-prisma-1', _count: { _all: 2 } },
          { userId: 'user-prisma-2', _count: { _all: 1 } },
        ];
      },
    },
    interview: {
      async findMany() {
        return [];
      },
      async findFirst() {
        return null;
      },
      async count() {
        return 0;
      },
      async groupBy() {
        return [];
      },
    },
    applicationLead: {
      async findMany() {
        return [];
      },
      async findFirst() {
        return null;
      },
      async groupBy() {
        return [];
      },
    },
  };
  const repository = new ResumeLeadPrismaReadRepository(client);
  const filter = { keyword: '秦小暖' };

  const firstPage = await repository.listEnterpriseCandidateReadPage('company-prisma-1', filter, {
    page: 1,
    pageSize: 1,
  });
  const secondPage = await repository.listEnterpriseCandidateReadPage('company-prisma-1', filter, {
    page: 2,
    pageSize: 1,
  });
  const emptyPage = await repository.listEnterpriseCandidateReadPage('company-prisma-1', filter, {
    page: 3,
    pageSize: 1,
  });

  assert.deepEqual(firstPage.items.map((item) => item.userId), ['user-prisma-1']);
  assert.equal(firstPage.total, 2);
  assert.deepEqual(secondPage.items.map((item) => item.userId), ['user-prisma-2']);
  assert.equal(secondPage.total, 2);
  assert.deepEqual(emptyPage.items, []);
  assert.equal(emptyPage.total, 2);

  const where = buildEnterpriseCandidateReadWhere('company-prisma-1', filter);
  assert.deepEqual(calls, [
    {
      method: 'findMany',
      args: {
        where,
        include: applicationReadPrismaInclude,
        orderBy: applicationReadPrismaOrderBy,
        distinct: ['userId'],
        skip: 0,
        take: 1,
      },
    },
    { method: 'groupBy', args: { by: ['userId'], where, _count: { _all: true } } },
    {
      method: 'findMany',
      args: {
        where,
        include: applicationReadPrismaInclude,
        orderBy: applicationReadPrismaOrderBy,
        distinct: ['userId'],
        skip: 1,
        take: 1,
      },
    },
    { method: 'groupBy', args: { by: ['userId'], where, _count: { _all: true } } },
    {
      method: 'findMany',
      args: {
        where,
        include: applicationReadPrismaInclude,
        orderBy: applicationReadPrismaOrderBy,
        distinct: ['userId'],
        skip: 2,
        take: 1,
      },
    },
    { method: 'groupBy', args: { by: ['userId'], where, _count: { _all: true } } },
  ]);

  const schema = readWorkspaceFile('prisma/schema.prisma');
  const migration = readWorkspaceFile(
    'prisma/migrations/20260716150000_enterprise_candidate_pagination_index/migration.sql',
  );
  assert.equal(schema.includes('@@index([companyId, userId, updatedAt(sort: Desc)])'), true);
  assert.equal(migration.includes('CREATE INDEX "applications_companyId_userId_updatedAt_idx"'), true);
}

if (process.argv[1]?.endsWith('enterprise-candidate-prisma-pagination-contract.test.ts')) {
  void runEnterpriseCandidatePrismaPaginationContract().then(() => {
    console.log('enterprise candidate Prisma pagination contract passed');
  });
}
