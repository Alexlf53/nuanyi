import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import type { Prisma } from '@prisma/client';
import { AppModule } from '../src/app.module';
import { toCandidateProfileResumeJson } from '../src/modules/domain/applications/candidate-profile-resume.parser';
import type { ResumeRecord } from '../src/modules/domain/applications/resume-lead.contracts';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiFailure {
  success?: false;
  error?: {
    code?: string;
    message?: string | string[];
  };
  message?: string | string[];
  statusCode?: number;
}

interface PublicJobListResponse {
  items: Array<{
    jobId: string;
    title: string;
    city: string;
    publishedAt: string;
    distanceText?: string;
    recommendationReasons?: Array<{
      code: string;
      label: string;
    }>;
  }>;
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

async function boot() {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function authHeaders(token: string, userId: string) {
  return {
    authorization: `Bearer ${token}`,
    'x-miniapp-session-user-id': userId,
  };
}

async function createMiniappSession(
  prisma: PrismaService,
  baseUrl: string,
  input: { accountKey: string; userId: string; phone: string },
) {
  const password = 'RecommendedSort2026';
  const hash = createPasswordHash(password);

  await prisma.authAccount.create({
    data: {
      surface: 'miniapp',
      accountKey: input.accountKey,
      phone: input.phone,
      passwordHash: hash.passwordHash,
      passwordSalt: hash.passwordSalt,
      status: 'active',
      mustChangePassword: false,
      userId: input.userId,
      displayName: input.userId,
    },
  });

  const login = await request<{ token: string; userId: string }>(
    baseUrl,
    '/api/v1/miniapp/auth/login/password',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: input.phone, password }),
    },
  );
  assert.equal(login.status, 201, JSON.stringify(login.body));
  assert.equal(login.body.userId, input.userId);
  return { token: login.body.token, userId: input.userId };
}

function jobData(input: {
  id: string;
  companyId: string;
  companyName: string;
  title: string;
  standardJobCode?: string;
  standardJobName?: string;
  province: string;
  city: string;
  experienceRequirement: string;
  educationRequirement: string;
  accessibilityTags?: string[];
  publishedAt: Date;
  status?: 'published' | 'draft';
}) {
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
    salaryMin: 6000,
    salaryMax: 9000,
    salaryMonths: 12,
    headcount: 1,
    experienceRequirement: input.experienceRequirement,
    educationRequirement: input.educationRequirement,
    tags: [],
    accessibilityTags: input.accessibilityTags ?? [],
    benefits: [],
    description: '用于公开职位推荐排序 PostgreSQL HTTP 合同。',
    province: input.province,
    city: input.city,
    district: '西湖区',
    address: `${input.id} 号`,
    latitude: 30.2,
    longitude: 120.1,
    coordinateSystem: 'BD-09',
    status: input.status ?? 'published',
    rejectReason: null,
    submittedAt: new Date('2026-07-22T07:00:00.000Z'),
    reviewedAt: new Date('2026-07-22T07:30:00.000Z'),
    publishedAt: input.status === 'draft' ? null : input.publishedAt,
    offlineAt: null,
    currentAuditTaskId: null,
    latestUpdatedAt: input.publishedAt,
  };
}

async function main() {
  const suffix = randomUUID();
  const titlePrefix = `推荐排序合同-${suffix.slice(0, 8)}`;
  const accountKeys = {
    a: `recommended-miniapp-a-${suffix}`,
    b: `recommended-miniapp-b-${suffix}`,
    noExpectation: `recommended-miniapp-no-expectation-${suffix}`,
  };
  const userIds = {
    a: `recommended-user-a-${suffix}`,
    b: `recommended-user-b-${suffix}`,
    noExpectation: `recommended-user-no-expectation-${suffix}`,
  };
  const jobIds = {
    exact: `recommended-job-exact-${suffix}`,
    categoryA: `recommended-job-category-a-${suffix}`,
    categoryB: `recommended-job-category-b-${suffix}`,
    keywordProvince: `recommended-job-keyword-province-${suffix}`,
    recentOnly: `recommended-job-recent-only-${suffix}`,
    userBExact: `recommended-job-user-b-exact-${suffix}`,
    sameScoreTie: `recommended-job-user-b-tie-${suffix}`,
    draft: `recommended-job-draft-${suffix}`,
  };
  const catalogLeafIds = {
    a: `recommended-catalog-a-${suffix}`,
    b: `recommended-catalog-b-${suffix}`,
  };
  const runtime = await boot();

  try {
    const sessionA = await createMiniappSession(runtime.prisma, runtime.baseUrl, {
      accountKey: accountKeys.a,
      userId: userIds.a,
      phone: `1${String(Date.now()).slice(-10)}`,
    });
    const sessionB = await createMiniappSession(runtime.prisma, runtime.baseUrl, {
      accountKey: accountKeys.b,
      userId: userIds.b,
      phone: `1${String(Date.now() + 1).slice(-10)}`,
    });
    const sessionNoExpectation = await createMiniappSession(runtime.prisma, runtime.baseUrl, {
      accountKey: accountKeys.noExpectation,
      userId: userIds.noExpectation,
      phone: `1${String(Date.now() + 2).slice(-10)}`,
    });

    const candidateResumes: Array<{ userId: string; resume: Prisma.InputJsonObject }> = [
      {
        userId: userIds.a,
        resume: toCandidateProfileResumeJson({
          resumeId: `resume-${userIds.a}`,
          userId: userIds.a,
          basicInfo: {
            name: `候选人-${userIds.a.slice(0, 8)}`,
            mobile: '13800000001',
            highestEducation: '大专',
            workYears: '1-3年',
          },
          disabilityInfo: {},
          jobExpectations: [],
          experienceSummary: {
            skills: [],
            educationExperiences: [],
            workExperiences: [],
          },
          accessibilityTags: ['无障碍办公', '弹性通勤'],
          attachments: [],
          completenessScore: 0,
          missingRequiredFields: [],
          updatedAt: '2026-07-22T00:00:00.000Z',
          currentAddress: {
            address: '浙江省杭州市西湖区暖益路 100 号',
            longitude: 120.1,
            latitude: 30.2,
            coordinateSystem: 'BD-09',
          },
        } satisfies ResumeRecord),
      },
      {
        userId: userIds.b,
        resume: toCandidateProfileResumeJson({
          resumeId: `resume-${userIds.b}`,
          userId: userIds.b,
          basicInfo: {
            name: `候选人-${userIds.b.slice(0, 8)}`,
            mobile: '13800000002',
            highestEducation: '大专',
            workYears: '1-3年',
          },
          disabilityInfo: {},
          jobExpectations: [],
          experienceSummary: {
            skills: [],
            educationExperiences: [],
            workExperiences: [],
          },
          accessibilityTags: [],
          attachments: [],
          completenessScore: 0,
          missingRequiredFields: [],
          updatedAt: '2026-07-22T00:00:00.000Z',
        } satisfies ResumeRecord),
      },
      {
        userId: userIds.noExpectation,
        resume: toCandidateProfileResumeJson({
          resumeId: `resume-${userIds.noExpectation}`,
          userId: userIds.noExpectation,
          basicInfo: {
            name: `候选人-${userIds.noExpectation.slice(0, 8)}`,
            mobile: '13800000003',
            highestEducation: '本科',
            workYears: '3-5年',
          },
          disabilityInfo: {},
          jobExpectations: [],
          experienceSummary: {
            skills: [],
            educationExperiences: [],
            workExperiences: [],
          },
          accessibilityTags: ['无障碍办公'],
          attachments: [],
          completenessScore: 0,
          missingRequiredFields: [],
          updatedAt: '2026-07-22T00:00:00.000Z',
        } satisfies ResumeRecord),
      },
    ];

    await runtime.prisma.candidateProfile.createMany({
      data: candidateResumes,
    });

    await runtime.prisma.jobCatalogLeaf.createMany({
      data: [
        {
          id: catalogLeafIds.a,
          level1Name: '商务服务',
          level2Name: '文职',
          name: '数据录入文员',
          level1Order: 1,
          level2Order: 1,
          leafOrder: 1,
        },
        {
          id: catalogLeafIds.b,
          level1Name: '商务服务',
          level2Name: '运营',
          name: '运营专员',
          level1Order: 1,
          level2Order: 2,
          leafOrder: 1,
        },
      ],
    });

    await runtime.prisma.miniappJobExpectation.createMany({
      data: [
        {
          id: `expectation-a-${suffix}`,
          userId: userIds.a,
          title: '数据录入文员',
          standardJobCode: null,
          standardJobName: '数据录入文员',
          jobCatalogLeafId: catalogLeafIds.a,
          jobCatalogLevel1Name: '商务服务',
          jobCatalogLevel2Name: '文职',
          provinceCode: '330000',
          provinceName: '浙江省',
          cityCode: '330100',
          cityName: '杭州市',
          salaryMin: 6000,
          salaryMax: 9000,
          cities: ['杭州市'],
          salaryExpectation: null,
          industries: [],
          isCurrent: true,
        },
        {
          id: `expectation-b-${suffix}`,
          userId: userIds.b,
          title: '运营专员',
          standardJobCode: null,
          standardJobName: '运营专员',
          jobCatalogLeafId: catalogLeafIds.b,
          jobCatalogLevel1Name: '商务服务',
          jobCatalogLevel2Name: '运营',
          provinceCode: '330000',
          provinceName: '浙江省',
          cityCode: '330200',
          cityName: '宁波市',
          salaryMin: 6000,
          salaryMax: 9000,
          cities: ['宁波市'],
          salaryExpectation: null,
          industries: [],
          isCurrent: true,
        },
      ],
    });

    await runtime.prisma.job.createMany({
      data: [
        jobData({
          id: jobIds.exact,
          companyId: `company-a-${suffix}`,
          companyName: '杭州暖益科技 A',
          title: `${titlePrefix}-精确匹配岗位`,
          standardJobCode: 'OCC-WY-002',
          standardJobName: '数据录入文员',
          province: '浙江省',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          accessibilityTags: ['无障碍办公', '弹性通勤'],
          publishedAt: new Date('2026-07-21T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.categoryA,
          companyId: `company-b-${suffix}`,
          companyName: '杭州暖益科技 B',
          title: `${titlePrefix}-同类岗位 A`,
          standardJobCode: 'OCC-WY-003',
          standardJobName: '档案文员',
          province: '浙江省',
          city: '杭州市',
          experienceRequirement: '不限',
          educationRequirement: '不限',
          accessibilityTags: ['无障碍办公'],
          publishedAt: new Date('2026-07-17T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.categoryB,
          companyId: `company-c-${suffix}`,
          companyName: '杭州暖益科技 C',
          title: `${titlePrefix}-同类岗位 B`,
          standardJobCode: 'OCC-WY-001',
          standardJobName: '文员',
          province: '浙江省',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          accessibilityTags: ['无障碍办公'],
          publishedAt: new Date('2026-07-17T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.keywordProvince,
          companyId: `company-d-${suffix}`,
          companyName: '宁波暖益科技 D',
          title: `${titlePrefix}-数据录入文员兼职`,
          province: '浙江省',
          city: '宁波市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-18T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.recentOnly,
          companyId: `company-e-${suffix}`,
          companyName: '广州暖益科技 E',
          title: `${titlePrefix}-最新但不匹配岗位`,
          standardJobCode: 'OCC-CC-001',
          standardJobName: '仓库管理员',
          province: '广东省',
          city: '广州市',
          experienceRequirement: '5-10年',
          educationRequirement: '本科',
          publishedAt: new Date('2026-07-22T09:00:00.000Z'),
        }),
        jobData({
          id: jobIds.userBExact,
          companyId: `company-f-${suffix}`,
          companyName: '宁波暖益科技 F',
          title: `${titlePrefix}-用户 B 精确匹配`,
          standardJobCode: 'OCC-YY-001',
          standardJobName: '运营专员',
          province: '浙江省',
          city: '宁波市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-20T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.sameScoreTie,
          companyId: `company-h-${suffix}`,
          companyName: '温州暖益科技 H',
          title: `${titlePrefix}-同分稳定岗位`,
          standardJobCode: 'OCC-CC-002',
          standardJobName: '理货员',
          province: '浙江省',
          city: '温州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-20T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.draft,
          companyId: `company-g-${suffix}`,
          companyName: '草稿企业',
          title: `${titlePrefix}-草稿岗位`,
          standardJobCode: 'OCC-WY-002',
          standardJobName: '数据录入文员',
          province: '浙江省',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T08:00:00.000Z'),
          status: 'draft',
        }),
      ],
    });

    const anonymous = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=recommended&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
    );
    assert.equal(anonymous.status, 401, JSON.stringify(anonymous.body));
    assert.equal(anonymous.body.error?.code, 'AUTH_MINIAPP_SESSION_REQUIRED');

    const personalized = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=recommended&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=7`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(personalized.status, 200, JSON.stringify(personalized.body));
    assert.deepEqual(personalized.body.data.items.map((item) => item.jobId), [
      jobIds.exact,
      jobIds.categoryB,
      jobIds.categoryA,
      jobIds.keywordProvince,
      jobIds.userBExact,
      jobIds.sameScoreTie,
      jobIds.recentOnly,
    ]);
    assert.equal(personalized.body.data.items.some((item) => item.jobId === jobIds.draft), false);
    assert.deepEqual(personalized.body.data.items[0].recommendationReasons, [
      { code: 'EXPECTED_JOB_EXACT', label: '职位与期望岗位一致' },
      { code: 'EXPECTED_CITY_EXACT', label: '工作城市符合期望' },
    ]);
    assert.equal(personalized.body.data.items[0].recommendationReasons?.length, 2);
    assert.match(personalized.body.data.items[0].distanceText ?? '', /^\d+(\.\d+)?(米|千米)$/);
    assert.deepEqual(personalized.body.data.items.slice(4, 6).map((item) => item.jobId), [
      jobIds.userBExact,
      jobIds.sameScoreTie,
    ]);

    const secondPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=recommended&keyword=${encodeURIComponent(titlePrefix)}&page=2&pageSize=2`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(secondPage.status, 200, JSON.stringify(secondPage.body));
    assert.deepEqual(secondPage.body.data.items.map((item) => item.jobId), [jobIds.categoryA, jobIds.keywordProvince]);
    assert.equal(secondPage.body.data.pagination.totalItems, 7);
    assert.equal(secondPage.body.data.pagination.totalPages, 4);

    const comboPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=recommended&keyword=${encodeURIComponent(titlePrefix)}` +
        `&city=${encodeURIComponent('杭州市')}&experienceRequirement=${encodeURIComponent('1-3年')}` +
        `&educationRequirement=${encodeURIComponent('大专')}&page=2&pageSize=1`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(comboPage.status, 200, JSON.stringify(comboPage.body));
    assert.deepEqual(comboPage.body.data.items.map((item) => item.jobId), [jobIds.categoryB]);
    assert.equal(comboPage.body.data.pagination.totalItems, 2);

    const noExpectation = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=recommended&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=3`,
      { headers: authHeaders(sessionNoExpectation.token, sessionNoExpectation.userId) },
    );
    assert.equal(noExpectation.status, 200, JSON.stringify(noExpectation.body));
    assert.deepEqual(noExpectation.body.data.items, []);
    assert.equal(noExpectation.body.data.pagination.totalItems, 0);
    assert.equal(noExpectation.body.data.pagination.totalPages, 0);

    const forgedHeader = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=recommended&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
      { headers: authHeaders(sessionA.token, sessionB.userId) },
    );
    assert.equal(forgedHeader.status, 200, JSON.stringify(forgedHeader.body));
    assert.deepEqual(forgedHeader.body.data.items.map((item) => item.jobId), [jobIds.exact, jobIds.categoryB]);

    const sessionBPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=recommended&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
      { headers: authHeaders(sessionB.token, sessionB.userId) },
    );
    assert.equal(sessionBPage.status, 200, JSON.stringify(sessionBPage.body));
    assert.deepEqual(sessionBPage.body.data.items.map((item) => item.jobId), [jobIds.userBExact, jobIds.keywordProvince]);
  } finally {
    await runtime.prisma.job.deleteMany({ where: { id: { contains: suffix } } });
    await runtime.prisma.miniappJobExpectation.deleteMany({ where: { userId: { in: Object.values(userIds) } } });
    await runtime.prisma.jobCatalogLeaf.deleteMany({ where: { id: { in: Object.values(catalogLeafIds) } } });
    await runtime.prisma.candidateProfile.deleteMany({ where: { userId: { in: Object.values(userIds) } } });
    const accounts = await runtime.prisma.authAccount.findMany({
      where: { accountKey: { in: Object.values(accountKeys) } },
      select: { id: true },
    });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accounts.map((item) => item.id) } } });
    await runtime.prisma.authAccount.deleteMany({ where: { accountKey: { in: Object.values(accountKeys) } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('miniapp public job recommendation sort postgres http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
