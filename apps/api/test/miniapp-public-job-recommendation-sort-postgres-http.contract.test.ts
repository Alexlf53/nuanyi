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
    recommendationRelevance?: 'exact_leaf' | 'same_level_2' | 'same_level_1' | 'unrelated';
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
  jobCatalogLeafId?: string;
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
    jobCatalogLeafId: input.jobCatalogLeafId ?? null,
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
    sameLevel2: `recommended-job-same-level-2-${suffix}`,
    sameLevel1: `recommended-job-same-level-1-${suffix}`,
    unrelatedRecent: `recommended-job-unrelated-recent-${suffix}`,
    recentOnly: `recommended-job-recent-only-${suffix}`,
    userBExact: `recommended-job-user-b-exact-${suffix}`,
    draft: `recommended-job-draft-${suffix}`,
  };
  const catalogLeafIds = {
    customerManager: `recommended-catalog-customer-manager-${suffix}`,
    customerSupervisor: `recommended-catalog-customer-supervisor-${suffix}`,
    productManager: `recommended-catalog-product-manager-${suffix}`,
    warehouseManager: `recommended-catalog-warehouse-manager-${suffix}`,
    operationsSpecialist: `recommended-catalog-operations-specialist-${suffix}`,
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
          id: catalogLeafIds.customerManager,
          level1Name: '管理岗',
          level2Name: '客服管理',
          name: '客服经理',
          level1Order: 1,
          level2Order: 1,
          leafOrder: 1,
        },
        {
          id: catalogLeafIds.customerSupervisor,
          level1Name: '管理岗',
          level2Name: '客服管理',
          name: '客服主管',
          level1Order: 1,
          level2Order: 1,
          leafOrder: 2,
        },
        {
          id: catalogLeafIds.productManager,
          level1Name: '管理岗',
          level2Name: '产品管理',
          name: '产品经理',
          level1Order: 1,
          level2Order: 2,
          leafOrder: 1,
        },
        {
          id: catalogLeafIds.warehouseManager,
          level1Name: '供应链',
          level2Name: '仓储管理',
          name: '仓库经理',
          level1Order: 2,
          level2Order: 1,
          leafOrder: 1,
        },
        {
          id: catalogLeafIds.operationsSpecialist,
          level1Name: '商务服务',
          level2Name: '运营',
          name: '运营专员',
          level1Order: 3,
          level2Order: 1,
          leafOrder: 1,
        },
      ],
    });

    await runtime.prisma.miniappJobExpectation.createMany({
      data: [
        {
          id: `expectation-a-${suffix}`,
          userId: userIds.a,
          title: '客服经理',
          standardJobCode: null,
          standardJobName: '客服经理',
          jobCatalogLeafId: catalogLeafIds.customerManager,
          jobCatalogLevel1Name: '管理岗',
          jobCatalogLevel2Name: '客服管理',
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
          jobCatalogLeafId: catalogLeafIds.operationsSpecialist,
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
          title: `  ${titlePrefix}-客服 经 理-精确匹配岗位  `,
          jobCatalogLeafId: catalogLeafIds.customerManager,
          standardJobCode: null,
          standardJobName: '客服经理',
          province: '浙江省',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          accessibilityTags: ['无障碍办公', '弹性通勤'],
          publishedAt: new Date('2026-07-21T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.sameLevel2,
          companyId: `company-b-${suffix}`,
          companyName: '杭州暖益科技 B',
          title: `${titlePrefix}-客服经理-同细分方向岗位`,
          jobCatalogLeafId: catalogLeafIds.customerSupervisor,
          standardJobCode: null,
          standardJobName: '客服主管',
          province: '浙江省',
          city: '杭州市',
          experienceRequirement: '不限',
          educationRequirement: '不限',
          accessibilityTags: ['无障碍办公'],
          publishedAt: new Date('2026-07-17T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.sameLevel1,
          companyId: `company-c-${suffix}`,
          companyName: '杭州暖益科技 C',
          title: `${titlePrefix}-客服经理-同大类岗位`,
          jobCatalogLeafId: catalogLeafIds.productManager,
          standardJobCode: null,
          standardJobName: '产品经理',
          province: '浙江省',
          city: '温州市',
          experienceRequirement: '5-10年',
          educationRequirement: '本科',
          publishedAt: new Date('2026-07-18T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.unrelatedRecent,
          companyId: `company-d-${suffix}`,
          companyName: '宁波暖益科技 D',
          title: `${titlePrefix}-客服经理-非同类但条件更优岗位`,
          jobCatalogLeafId: catalogLeafIds.warehouseManager,
          standardJobCode: null,
          standardJobName: '仓库经理',
          province: '浙江省',
          city: '杭州市',
          experienceRequirement: '不限',
          educationRequirement: '不限',
          accessibilityTags: ['无障碍办公', '弹性通勤'],
          publishedAt: new Date('2026-07-22T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.recentOnly,
          companyId: `company-e-${suffix}`,
          companyName: '广州暖益科技 E',
          title: `${titlePrefix}-最新但不匹配岗位`,
          jobCatalogLeafId: catalogLeafIds.warehouseManager,
          standardJobCode: null,
          standardJobName: '仓库经理',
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
          title: `${titlePrefix}-运营专员-用户 B 精确匹配`,
          jobCatalogLeafId: catalogLeafIds.operationsSpecialist,
          standardJobCode: null,
          standardJobName: '运营专员',
          province: '浙江省',
          city: '宁波市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-20T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.draft,
          companyId: `company-g-${suffix}`,
          companyName: '草稿企业',
          title: `${titlePrefix}-客服经理-草稿岗位`,
          jobCatalogLeafId: catalogLeafIds.customerManager,
          standardJobCode: null,
          standardJobName: '客服经理',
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
      jobIds.unrelatedRecent,
      jobIds.sameLevel2,
      jobIds.sameLevel1,
    ]);
    assert.equal(personalized.body.data.items.some((item) => item.jobId === jobIds.draft), false);
    assert.deepEqual(personalized.body.data.items.map((item) => item.recommendationRelevance), [
      'exact_leaf',
      'title_match',
      'title_match',
      'title_match',
    ]);
    assert.deepEqual(personalized.body.data.items[0].recommendationReasons, [
      { code: 'EXPECTED_JOB_EXACT_LEAF', label: '职位与期望岗位一致' },
      { code: 'EXPECTED_CITY_EXACT', label: '工作城市符合期望' },
    ]);
    assert.deepEqual(personalized.body.data.items[1].recommendationReasons, [
      { code: 'EXPECTED_JOB_TITLE_MATCH', label: '职位名称与期望匹配' },
      { code: 'EXPECTED_CITY_EXACT', label: '工作城市符合期望' },
    ]);
    assert.deepEqual(personalized.body.data.items[2].recommendationReasons, [
      { code: 'EXPECTED_JOB_TITLE_MATCH', label: '职位名称与期望匹配' },
      { code: 'EXPECTED_CITY_EXACT', label: '工作城市符合期望' },
    ]);
    assert.match(personalized.body.data.items[0].distanceText ?? '', /^\d+(\.\d+)?(米|千米)$/);
    assert.equal(personalized.body.data.items[1]?.jobId, jobIds.unrelatedRecent);
    assert.equal(personalized.body.data.items[3]?.jobId, jobIds.sameLevel1);

    const secondPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=recommended&keyword=${encodeURIComponent(titlePrefix)}&page=2&pageSize=2`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(secondPage.status, 200, JSON.stringify(secondPage.body));
    assert.deepEqual(secondPage.body.data.items.map((item) => item.jobId), [jobIds.sameLevel2, jobIds.sameLevel1]);
    assert.equal(secondPage.body.data.pagination.totalItems, 4);
    assert.equal(secondPage.body.data.pagination.totalPages, 2);

    const comboPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=recommended&keyword=${encodeURIComponent(titlePrefix)}` +
        `&city=${encodeURIComponent('杭州市')}&experienceRequirement=${encodeURIComponent('1-3年')}` +
        `&educationRequirement=${encodeURIComponent('大专')}&page=2&pageSize=1`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(comboPage.status, 200, JSON.stringify(comboPage.body));
    assert.deepEqual(comboPage.body.data.items.map((item) => item.jobId), []);
    assert.equal(comboPage.body.data.pagination.totalItems, 1);

    const latestPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=latest&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=7`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(latestPage.status, 200, JSON.stringify(latestPage.body));
    assert.deepEqual(latestPage.body.data.items.map((item) => item.jobId), [
      jobIds.unrelatedRecent,
      jobIds.exact,
      jobIds.sameLevel1,
      jobIds.sameLevel2,
    ]);
    assert.equal(latestPage.body.data.pagination.totalItems, 4);

    const nearbyPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=nearby&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=7`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(nearbyPage.status, 200, JSON.stringify(nearbyPage.body));
    assert.deepEqual(nearbyPage.body.data.items.map((item) => item.jobId), [
      jobIds.unrelatedRecent,
      jobIds.exact,
      jobIds.sameLevel1,
      jobIds.sameLevel2,
    ]);
    assert.equal(nearbyPage.body.data.pagination.totalItems, 4);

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
    assert.deepEqual(forgedHeader.body.data.items.map((item) => item.jobId), [jobIds.exact, jobIds.unrelatedRecent]);

    const sessionBPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=recommended&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
      { headers: authHeaders(sessionB.token, sessionB.userId) },
    );
    assert.equal(sessionBPage.status, 200, JSON.stringify(sessionBPage.body));
    assert.deepEqual(sessionBPage.body.data.items.map((item) => item.jobId), [jobIds.userBExact]);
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
