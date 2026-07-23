import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { JobStatus } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type CandidateSearchResponse = {
  data: {
    items: Array<{
      candidateId: string;
      candidateName?: string;
      matchScore?: number;
      matchType?: 'exact' | 'expanded';
      updatedAt: string;
      shortlisted: boolean;
    }>;
    pagination: {
      page: number;
      pageSize: number;
      totalItems: number;
      totalPages: number;
    };
    jobOptions: Array<{
      jobId: string;
      title: string;
      standardJobCode?: string;
      standardJobName?: string;
      updatedAt: string;
    }>;
    activeJobId?: string;
    activeSort: 'match' | 'updated_at';
  };
};

type CandidateByJobDetailResponse = {
  data: {
    candidateId: string;
    candidateName?: string;
    mobile?: string;
    matchingJobs: Array<{ jobId: string; title: string; matchType: 'exact' | 'expanded' }>;
  };
};

type CandidateShortlistWriteResponse = {
  data: {
    shortlist: { candidateId: string; shortlistedAt: string };
    created: boolean;
  };
};

type CandidateShortlistReadResponse = {
  data: { candidateId: string; shortlistedAt: string };
};

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: (await response.json()) as T };
}

async function boot() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function enterpriseToken(
  prisma: PrismaService,
  baseUrl: string,
  companyId: string,
  withRole = true,
) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `candidate-job-search-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });

  if (withRole) {
    const role = await prisma.rbacRole.findFirstOrThrow({
      where: { surface: 'enterprise', code: 'enterprise_admin' },
    });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  }

  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

function jobData(input: {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  updatedAt: string;
  standardJobCode?: string;
  standardJobName?: string;
  status?: 'published' | 'draft';
}) {
  const publishedAt = input.status === 'draft' ? null : new Date('2026-07-23T08:00:00.000Z');
  return {
    id: input.id,
    jobGroupId: `group-${input.id}`,
    companyId: input.companyId,
    companyName: input.companyName,
    publisherAccountId: `publisher-${input.companyId}`,
    title: input.title,
    standardJobCode: input.standardJobCode ?? null,
    standardJobName: input.standardJobName ?? null,
    salaryMode: 'range',
    salaryMin: 5000,
    salaryMax: 8000,
    salaryMonths: 12,
    headcount: 1,
    experienceRequirement: '不限',
    educationRequirement: '不限',
    tags: [],
    accessibilityTags: [],
    benefits: [],
    description: '用于企业按职位搜索人才合同。',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: `${input.id} 号`,
    latitude: 30.2,
    longitude: 120.1,
    coordinateSystem: 'BD-09',
    status: input.status ?? 'published',
    rejectReason: null,
    submittedAt: new Date('2026-07-23T07:00:00.000Z'),
    reviewedAt: new Date('2026-07-23T07:30:00.000Z'),
    publishedAt,
    offlineAt: null,
    currentAuditTaskId: null,
    latestUpdatedAt: new Date(input.updatedAt),
  };
}

function candidatePath(query: Record<string, string>) {
  const params = new URLSearchParams(query);
  return `/api/v1/enterprise/candidates/by-job?${params.toString()}`;
}

function candidateDetailPath(candidateId: string) {
  return `/api/v1/enterprise/candidates/by-job/${candidateId}`;
}

function candidateShortlistPath(candidateId: string) {
  return `/api/v1/enterprise/candidates/by-job/${candidateId}/shortlist`;
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const suffix = randomUUID();
  const searchKeyword = suffix.slice(0, 8);
  const companyId = `candidate-job-search-company-${suffix}`;
  const companyName = `职位匹配公司-${suffix.slice(0, 6)}`;
  const otherCompanyId = `candidate-job-search-other-company-${suffix}`;
  const jobIds = {
    latest: `candidate-job-search-job-latest-${suffix}`,
    older: `candidate-job-search-job-older-${suffix}`,
    draft: `candidate-job-search-job-draft-${suffix}`,
    other: `candidate-job-search-job-other-${suffix}`,
  };
  const candidates = {
    exact: `candidate-job-search-exact-${suffix}`,
    alias: `candidate-job-search-alias-${suffix}`,
    category: `candidate-job-search-category-${suffix}`,
    adminExact: `candidate-job-search-admin-exact-${suffix}`,
    adminExpanded: `candidate-job-search-admin-expanded-${suffix}`,
    miss: `candidate-job-search-miss-${suffix}`,
  };
  const runtime = await boot();
  const accounts: string[] = [];

  try {
    const admin = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyId);
    const denied = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyId, false);
    const noJobs = await enterpriseToken(runtime.prisma, runtime.baseUrl, `candidate-job-search-empty-${suffix}`);
    const otherAdmin = await enterpriseToken(runtime.prisma, runtime.baseUrl, otherCompanyId);
    accounts.push(admin.accountId, denied.accountId, noJobs.accountId, otherAdmin.accountId);

    await runtime.prisma.job.createMany({
      data: [
        jobData({
          id: jobIds.latest,
          companyId,
          companyName,
          title: '客服专员（无障碍）',
          standardJobCode: 'OCC-CS-001',
          standardJobName: '售后客服专员',
          updatedAt: '2026-07-23T11:00:00.000Z',
        }),
        jobData({
          id: jobIds.older,
          companyId,
          companyName,
          title: '行政助理（双休）',
          standardJobCode: 'OCC-XZ-003',
          standardJobName: '行政助理',
          updatedAt: '2026-07-23T09:00:00.000Z',
        }),
        jobData({
          id: jobIds.draft,
          companyId,
          companyName,
          title: '草稿职位',
          standardJobCode: 'OCC-WY-001',
          standardJobName: '文员',
          updatedAt: '2026-07-23T12:00:00.000Z',
          status: 'draft',
        }),
        jobData({
          id: jobIds.other,
          companyId: otherCompanyId,
          companyName: '其他企业',
          title: '其他企业文员',
          standardJobCode: 'OCC-WY-001',
          standardJobName: '文员',
          updatedAt: '2026-07-23T12:30:00.000Z',
        }),
      ],
    });

    await runtime.prisma.candidateProfile.createMany({
      data: [
        {
          userId: candidates.exact,
          resume: {
            basicInfo: {
              name: `精确匹配候选人-${searchKeyword}`,
              mobile: '13812345678',
              highestEducation: '本科',
              workYears: '3-5年',
            },
            jobExpectations: [{ expectationId: 'exp-1', title: '售后客服专员', standardJobCode: 'OCC-CS-001', cities: ['杭州市'] }],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {},
            accessibilityTags: [],
            attachments: [],
            completenessScore: 100,
            missingRequiredFields: [],
            updatedAt: '2026-07-23T08:00:00.000Z',
          } as never,
        },
        {
          userId: candidates.alias,
          resume: {
            basicInfo: { name: `别名扩展候选人-${searchKeyword}`, highestEducation: '大专', workYears: '1-3年' },
            jobExpectations: [{ expectationId: 'exp-2', title: '客服专员', cities: ['杭州市'] }],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {},
            accessibilityTags: [],
            attachments: [],
            completenessScore: 100,
            missingRequiredFields: [],
            updatedAt: '2026-07-23T10:00:00.000Z',
          } as never,
        },
        {
          userId: candidates.category,
          resume: {
            basicInfo: { name: `同类扩展候选人-${searchKeyword}`, highestEducation: '大专', workYears: '1-3年' },
            jobExpectations: [{ expectationId: 'exp-3', title: '电话客服专员', standardJobCode: 'OCC-CS-003', cities: ['杭州市'] }],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {},
            accessibilityTags: [],
            attachments: [],
            completenessScore: 100,
            missingRequiredFields: [],
            updatedAt: '2026-07-23T09:00:00.000Z',
          } as never,
        },
        {
          userId: candidates.adminExact,
          resume: {
            basicInfo: { name: `行政精确候选人-${searchKeyword}`, highestEducation: '本科', workYears: '3-5年' },
            jobExpectations: [{ expectationId: 'exp-4', title: '行政助理', standardJobCode: 'OCC-XZ-003', cities: ['杭州市'] }],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {},
            accessibilityTags: [],
            attachments: [],
            completenessScore: 100,
            missingRequiredFields: [],
            updatedAt: '2026-07-23T07:00:00.000Z',
          } as never,
        },
        {
          userId: candidates.adminExpanded,
          resume: {
            basicInfo: { name: `行政扩展候选人-${searchKeyword}`, highestEducation: '大专', workYears: '1-3年' },
            jobExpectations: [{ expectationId: 'exp-5', title: '行政', cities: ['杭州市'] }],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {},
            accessibilityTags: [],
            attachments: [],
            completenessScore: 100,
            missingRequiredFields: [],
            updatedAt: '2026-07-23T06:00:00.000Z',
          } as never,
        },
        {
          userId: candidates.miss,
          resume: {
            basicInfo: { name: `不匹配候选人-${searchKeyword}`, highestEducation: '高中', workYears: '不限' },
            jobExpectations: [{ expectationId: 'exp-6', title: '仓库管理员', standardJobCode: 'OCC-CC-001', cities: ['杭州市'] }],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {},
            accessibilityTags: [],
            attachments: [],
            completenessScore: 100,
            missingRequiredFields: [],
            updatedAt: '2026-07-23T12:00:00.000Z',
          } as never,
        },
      ],
    });
    await Promise.all([
      runtime.prisma.candidateProfile.update({
        where: { userId: candidates.exact },
        data: { updatedAt: new Date('2026-07-23T08:00:00.000Z') },
      }),
      runtime.prisma.candidateProfile.update({
        where: { userId: candidates.alias },
        data: { updatedAt: new Date('2026-07-23T10:00:00.000Z') },
      }),
      runtime.prisma.candidateProfile.update({
        where: { userId: candidates.category },
        data: { updatedAt: new Date('2026-07-23T09:00:00.000Z') },
      }),
      runtime.prisma.candidateProfile.update({
        where: { userId: candidates.adminExact },
        data: { updatedAt: new Date('2026-07-23T07:00:00.000Z') },
      }),
      runtime.prisma.candidateProfile.update({
        where: { userId: candidates.adminExpanded },
        data: { updatedAt: new Date('2026-07-23T06:00:00.000Z') },
      }),
      runtime.prisma.candidateProfile.update({
        where: { userId: candidates.miss },
        data: { updatedAt: new Date('2026-07-23T12:00:00.000Z') },
      }),
    ]);
    await runtime.prisma.enterpriseTalentShortlist.create({
      data: {
        companyId: otherCompanyId,
        candidateId: candidates.alias,
        createdByAccountId: otherAdmin.accountId,
      },
    });

    assert.equal((await request<unknown>(runtime.baseUrl, candidatePath({ keyword: searchKeyword, page: '1', pageSize: '10' }))).status, 401);
    assert.equal(
      (
        await request<unknown>(runtime.baseUrl, candidatePath({ keyword: searchKeyword, page: '1', pageSize: '10' }), {
          headers: { authorization: `Bearer ${denied.token}` },
        })
      ).status,
      403,
    );

    const defaultMatch = await request<CandidateSearchResponse>(
      runtime.baseUrl,
      candidatePath({ keyword: searchKeyword, page: '1', pageSize: '10' }),
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(defaultMatch.status, 200, JSON.stringify(defaultMatch.body));
    assert.deepEqual(
      defaultMatch.body.data.jobOptions.map((item) => item.jobId),
      [jobIds.latest, jobIds.older],
    );
    assert.equal(defaultMatch.body.data.activeJobId, jobIds.latest);
    assert.equal(defaultMatch.body.data.activeSort, 'match');
    assert.deepEqual(
      defaultMatch.body.data.items.map((item) => ({
        candidateId: item.candidateId,
        matchScore: item.matchScore,
        matchType: item.matchType,
        updatedAt: item.updatedAt,
        shortlisted: item.shortlisted,
      })),
      [
        {
          candidateId: candidates.exact,
          matchScore: 2,
          matchType: 'exact',
          updatedAt: '2026-07-23T08:00:00.000Z',
          shortlisted: false,
        },
        {
          candidateId: candidates.alias,
          matchScore: 1,
          matchType: 'expanded',
          updatedAt: '2026-07-23T10:00:00.000Z',
          shortlisted: false,
        },
        {
          candidateId: candidates.category,
          matchScore: 1,
          matchType: 'expanded',
          updatedAt: '2026-07-23T09:00:00.000Z',
          shortlisted: false,
        },
      ],
    );

    assert.equal((await request<unknown>(runtime.baseUrl, candidateDetailPath(candidates.exact))).status, 401);
    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateDetailPath(candidates.exact), {
        headers: { authorization: `Bearer ${denied.token}` },
      })).status,
      403,
    );
    const detail = await request<CandidateByJobDetailResponse>(
      runtime.baseUrl,
      candidateDetailPath(candidates.exact),
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(detail.status, 200, JSON.stringify(detail.body));
    assert.equal(detail.body.data.candidateId, candidates.exact);
    assert.equal(detail.body.data.mobile, '13812345678');
    assert.deepEqual(detail.body.data.matchingJobs, [
      { jobId: jobIds.latest, title: '客服专员（无障碍）', matchType: 'exact' },
    ]);
    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateDetailPath(candidates.miss), {
        headers: { authorization: `Bearer ${admin.token}` },
      })).status,
      403,
    );
    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateDetailPath(`missing-${suffix}`), {
        headers: { authorization: `Bearer ${admin.token}` },
      })).status,
      404,
    );
    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateDetailPath(candidates.exact), {
        headers: { authorization: `Bearer ${otherAdmin.token}` },
      })).status,
      403,
    );

    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateShortlistPath(candidates.exact), { method: 'POST' })).status,
      401,
    );
    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateShortlistPath(candidates.exact), {
        method: 'POST',
        headers: { authorization: `Bearer ${denied.token}` },
      })).status,
      403,
    );
    const firstShortlist = await request<CandidateShortlistWriteResponse>(
      runtime.baseUrl,
      candidateShortlistPath(candidates.exact),
      { method: 'POST', headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(firstShortlist.status, 201, JSON.stringify(firstShortlist.body));
    assert.equal(firstShortlist.body.data.created, true);
    assert.equal(firstShortlist.body.data.shortlist.candidateId, candidates.exact);
    assert.match(firstShortlist.body.data.shortlist.shortlistedAt, /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
    const shortlistStatusReadback = await request<CandidateSearchResponse>(
      runtime.baseUrl,
      candidatePath({ keyword: searchKeyword, page: '1', pageSize: '10' }),
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(shortlistStatusReadback.status, 200, JSON.stringify(shortlistStatusReadback.body));
    assert.deepEqual(
      shortlistStatusReadback.body.data.items.map((item) => ({
        candidateId: item.candidateId,
        shortlisted: item.shortlisted,
      })),
      [
        { candidateId: candidates.exact, shortlisted: true },
        { candidateId: candidates.alias, shortlisted: false },
        { candidateId: candidates.category, shortlisted: false },
      ],
    );

    const repeatedShortlist = await request<CandidateShortlistWriteResponse>(
      runtime.baseUrl,
      candidateShortlistPath(candidates.exact),
      { method: 'POST', headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(repeatedShortlist.status, 201, JSON.stringify(repeatedShortlist.body));
    assert.deepEqual(repeatedShortlist.body.data, {
      shortlist: firstShortlist.body.data.shortlist,
      created: false,
    });
    assert.equal(
      await runtime.prisma.enterpriseTalentShortlist.count({
        where: { companyId, candidateId: candidates.exact },
      }),
      1,
    );
    assert.equal(
      await runtime.prisma.auditLog.count({
        where: {
          category: 'leadWriteActions',
          module: 'enterprise.talent-pool',
          targetObject: candidates.exact,
          action: 'shortlist',
          outcome: 'accepted',
        },
      }),
      2,
    );
    const shortlistReadback = await request<CandidateShortlistReadResponse>(
      runtime.baseUrl,
      candidateShortlistPath(candidates.exact),
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(shortlistReadback.status, 200, JSON.stringify(shortlistReadback.body));
    assert.deepEqual(shortlistReadback.body.data, firstShortlist.body.data.shortlist);
    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateShortlistPath(candidates.miss), {
        method: 'POST',
        headers: { authorization: `Bearer ${admin.token}` },
      })).status,
      403,
    );
    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateShortlistPath(candidates.exact), {
        method: 'POST',
        headers: { authorization: `Bearer ${otherAdmin.token}` },
      })).status,
      403,
    );
    assert.equal(
      await runtime.prisma.enterpriseTalentShortlist.count({ where: { companyId: otherCompanyId } }),
      1,
    );
    assert.equal(
      (await request<unknown>(runtime.baseUrl, `/api/v1/enterprise/candidates/${candidates.exact}`, {
        headers: { authorization: `Bearer ${admin.token}` },
      })).status,
      404,
    );

    const adminMatch = await request<CandidateSearchResponse>(
      runtime.baseUrl,
      candidatePath({ keyword: searchKeyword, jobId: jobIds.older, page: '1', pageSize: '10' }),
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(adminMatch.status, 200, JSON.stringify(adminMatch.body));
    assert.equal(adminMatch.body.data.activeJobId, jobIds.older);
    assert.deepEqual(
      adminMatch.body.data.items.map((item) => item.candidateId),
      [candidates.adminExact, candidates.adminExpanded],
    );

    const updatedSort = await request<CandidateSearchResponse>(
      runtime.baseUrl,
      candidatePath({ keyword: searchKeyword, jobId: jobIds.latest, sort: 'updated_at', page: '1', pageSize: '10' }),
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(updatedSort.status, 200, JSON.stringify(updatedSort.body));
    assert.equal(updatedSort.body.data.activeSort, 'updated_at');
    assert.deepEqual(
      updatedSort.body.data.items.map((item) => ({
        candidateId: item.candidateId,
        updatedAt: item.updatedAt,
      })),
      [
        { candidateId: candidates.alias, updatedAt: '2026-07-23T10:00:00.000Z' },
        { candidateId: candidates.category, updatedAt: '2026-07-23T09:00:00.000Z' },
        { candidateId: candidates.exact, updatedAt: '2026-07-23T08:00:00.000Z' },
      ],
    );

    const pageTwo = await request<CandidateSearchResponse>(
      runtime.baseUrl,
      candidatePath({ keyword: searchKeyword, jobId: jobIds.latest, page: '2', pageSize: '2' }),
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(pageTwo.status, 200, JSON.stringify(pageTwo.body));
    assert.deepEqual(pageTwo.body.data.items.map((item) => item.candidateId), [candidates.category]);
    assert.deepEqual(pageTwo.body.data.pagination, {
      page: 2,
      pageSize: 2,
      totalItems: 3,
      totalPages: 2,
    });

    const emptyCompanyJobs = await request<CandidateSearchResponse>(
      runtime.baseUrl,
      candidatePath({ page: '1', pageSize: '10' }),
      { headers: { authorization: `Bearer ${noJobs.token}` } },
    );
    assert.equal(emptyCompanyJobs.status, 200, JSON.stringify(emptyCompanyJobs.body));
    assert.equal(emptyCompanyJobs.body.data.items.length, 0);
    assert.deepEqual(emptyCompanyJobs.body.data.jobOptions, []);
    assert.equal(emptyCompanyJobs.body.data.activeJobId, undefined);
    assert.equal(emptyCompanyJobs.body.data.pagination.totalItems, 0);

    await runtime.prisma.job.update({
      where: { id: jobIds.latest },
      data: { status: 'offline', offlineAt: new Date('2026-07-23T12:00:00.000Z') },
    });
    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateDetailPath(candidates.exact), {
        headers: { authorization: `Bearer ${admin.token}` },
      })).status,
      403,
    );
    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateShortlistPath(candidates.exact), {
        method: 'POST',
        headers: { authorization: `Bearer ${admin.token}` },
      })).status,
      403,
    );
    assert.equal(
      (await request<unknown>(runtime.baseUrl, candidateShortlistPath(candidates.exact), {
        headers: { authorization: `Bearer ${admin.token}` },
      })).status,
      403,
    );
  } finally {
    await runtime.prisma.enterpriseTalentShortlist.deleteMany({
      where: { companyId: { in: [companyId, otherCompanyId] } },
    });
    await runtime.prisma.auditLog.deleteMany({
      where: { module: 'enterprise.talent-pool', targetObject: { in: Object.values(candidates) } },
    });
    await runtime.prisma.candidateProfile.deleteMany({
      where: { userId: { in: Object.values(candidates) } },
    });
    await runtime.prisma.job.deleteMany({ where: { id: { in: Object.values(jobIds) } } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accounts } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main()
  .then(() => console.log('enterprise candidate job search HTTP contract passed'))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
