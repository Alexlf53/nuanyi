import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import type { Prisma } from '@prisma/client';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function boot() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function createEnterpriseToken(
  prisma: PrismaService,
  baseUrl: string,
  companyId: string,
  withRole = true,
) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `candidate-by-job-${randomUUID()}`,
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

function publishedJob(id: string, companyId: string) {
  return {
    id,
    jobGroupId: `group-${id}`,
    companyId,
    companyName: '按职位人才合同企业',
    publisherAccountId: `publisher-${companyId}`,
    title: '客服经理',
    jobCatalogLeafId: 'catalog-customer-manager',
    standardJobCode: null,
    standardJobName: '客服经理',
    salaryMode: 'range', salaryMin: 5000, salaryMax: 8000, salaryMonths: 12, headcount: 1,
    experienceRequirement: '不限', educationRequirement: '不限', tags: [], accessibilityTags: [], benefits: [],
    description: '按职位人才合同职位。', province: '浙江省', city: '杭州市', district: '西湖区',
    address: '测试路 1 号', latitude: 30.2, longitude: 120.1, coordinateSystem: 'BD-09',
    status: 'published', rejectReason: null,
    submittedAt: new Date('2026-07-23T07:00:00.000Z'),
    reviewedAt: new Date('2026-07-23T07:30:00.000Z'),
    publishedAt: new Date('2026-07-23T08:00:00.000Z'),
    offlineAt: null, currentAuditTaskId: null, latestUpdatedAt: new Date('2026-07-23T09:00:00.000Z'),
  };
}

async function approveCompany(prisma: PrismaService, companyId: string) {
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `candidate-by-job-onboarding-${companyId}`,
      auditType: 'company_onboarding',
      companyId,
      adminMobile: '13800138000',
      companyName: '按职位人才合同企业',
      companyShortName: null,
      unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      legalPersonName: '认证负责人',
      companyNature: '民营企业',
      companySize: '20-99人',
      industry: '互联网/软件/信息技术',
      registeredAddress: '杭州市西湖区',
      accessibilityTags: [],
      recruitmentContactName: '认证联系人',
      recruitmentContactMobile: '13800138000',
      companyBenefits: [],
      authStatus: 'approved',
      status: 'approved',
      submittedAt: new Date(),
      reviewedAt: new Date(),
      latestUpdatedAt: new Date(),
      uniqueKey: `candidate-by-job-onboarding-${companyId}`,
    },
  });
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const suffix = randomUUID();
  const companyId = `candidate-by-job-company-${suffix}`;
  const otherCompanyId = `candidate-by-job-other-${suffix}`;
  const jobId = `candidate-by-job-${suffix}`;
  const candidateId = `candidate-by-job-candidate-${suffix}`;
  const missId = `candidate-by-job-miss-${suffix}`;
  const sameLevel2Id = `candidate-by-job-same-level-2-${suffix}`;
  const sameLevel1Id = `candidate-by-job-same-level-1-${suffix}`;
  const titleMatchDifferentCodeId = `candidate-by-job-title-match-different-code-${suffix}`;
  const runtime = await boot();
  const accounts: string[] = [];

  try {
    const admin = await createEnterpriseToken(runtime.prisma, runtime.baseUrl, companyId);
    const denied = await createEnterpriseToken(runtime.prisma, runtime.baseUrl, companyId, false);
    const other = await createEnterpriseToken(runtime.prisma, runtime.baseUrl, otherCompanyId);
    accounts.push(admin.accountId, denied.accountId, other.accountId);
    await approveCompany(runtime.prisma, companyId);
    await approveCompany(runtime.prisma, otherCompanyId);
    await runtime.prisma.jobCatalogLeaf.createMany({
      data: [
        { id: 'catalog-customer-manager', level1Name: '管理岗', level2Name: '客服管理', name: '客服经理', level1Order: 1, level2Order: 1, leafOrder: 1 },
        { id: 'catalog-customer-supervisor', level1Name: '管理岗', level2Name: '客服管理', name: '客服主管', level1Order: 1, level2Order: 1, leafOrder: 2 },
        { id: 'catalog-product-manager', level1Name: '管理岗', level2Name: '产品管理', name: '产品经理', level1Order: 1, level2Order: 2, leafOrder: 1 },
        { id: 'catalog-warehouse-manager', level1Name: '供应链', level2Name: '仓储管理', name: '仓库经理', level1Order: 2, level2Order: 1, leafOrder: 1 },
      ],
    });
    await runtime.prisma.job.create({ data: publishedJob(jobId, companyId) });
    await runtime.prisma.candidateProfile.createMany({
      data: [
        {
          userId: candidateId,
          resume: {
            resumeId: `resume-${candidateId}`, userId: candidateId, updatedAt: '2026-07-30T00:00:00.000Z',
            basicInfo: { name: '精确匹配候选人', mobile: '13812345678', highestEducation: '本科', workYears: '3-5年' },
            jobExpectations: [],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {}, accessibilityTags: [], attachments: [], completenessScore: 100, missingRequiredFields: [],
          } satisfies Prisma.InputJsonObject,
        },
        {
          userId: missId,
          resume: {
            resumeId: `resume-${missId}`, userId: missId, updatedAt: '2026-07-30T00:00:00.000Z',
            basicInfo: { name: '不匹配候选人', highestEducation: '大专', workYears: '1-3年' },
            jobExpectations: [],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {}, accessibilityTags: [], attachments: [], completenessScore: 100, missingRequiredFields: [],
          } satisfies Prisma.InputJsonObject,
        },
        {
          userId: sameLevel2Id,
          resume: {
            resumeId: `resume-${sameLevel2Id}`, userId: sameLevel2Id, updatedAt: '2026-07-30T00:00:00.000Z',
            basicInfo: { name: '同细分方向候选人', highestEducation: '大专', workYears: '1-3年' },
            jobExpectations: [],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {}, accessibilityTags: [], attachments: [], completenessScore: 100, missingRequiredFields: [],
          } satisfies Prisma.InputJsonObject,
        },
        {
          userId: sameLevel1Id,
          resume: {
            resumeId: `resume-${sameLevel1Id}`, userId: sameLevel1Id, updatedAt: '2026-07-31T00:00:00.000Z',
            basicInfo: { name: '同大类候选人', highestEducation: '大专', workYears: '1-3年' },
            jobExpectations: [],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {}, accessibilityTags: [], attachments: [], completenessScore: 100, missingRequiredFields: [],
          } satisfies Prisma.InputJsonObject,
        },
        {
          userId: titleMatchDifferentCodeId,
          resume: {
            resumeId: `resume-${titleMatchDifferentCodeId}`, userId: titleMatchDifferentCodeId, updatedAt: '2026-07-30T00:00:00.000Z',
            basicInfo: { name: '同名不同编码候选人', highestEducation: '大专', workYears: '1-3年' },
            jobExpectations: [],
            experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
            disabilityInfo: {}, accessibilityTags: [], attachments: [], completenessScore: 100, missingRequiredFields: [],
          } satisfies Prisma.InputJsonObject,
        },
      ],
    });
    await runtime.prisma.miniappJobExpectation.createMany({
      data: [
        {
          id: `expectation-${candidateId}`,
          userId: candidateId,
          title: '客服经理',
          standardJobCode: null,
          standardJobName: '客服经理',
          jobCatalogLeafId: 'catalog-customer-manager',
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
          id: `expectation-${candidateId}-same-level-2`,
          userId: candidateId,
          title: '客服主管',
          standardJobCode: null,
          standardJobName: '客服主管',
          jobCatalogLeafId: 'catalog-customer-supervisor',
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
          id: `expectation-${sameLevel2Id}`,
          userId: sameLevel2Id,
          title: '客服主管',
          standardJobCode: null,
          standardJobName: '客服主管',
          jobCatalogLeafId: 'catalog-customer-supervisor',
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
          id: `expectation-${sameLevel1Id}`,
          userId: sameLevel1Id,
          title: '产品经理',
          standardJobCode: null,
          standardJobName: '产品经理',
          jobCatalogLeafId: 'catalog-product-manager',
          jobCatalogLevel1Name: '管理岗',
          jobCatalogLevel2Name: '产品管理',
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
          id: `expectation-${missId}`,
          userId: missId,
          title: '仓库经理',
          standardJobCode: null,
          standardJobName: '仓库经理',
          jobCatalogLeafId: 'catalog-warehouse-manager',
          jobCatalogLevel1Name: '供应链',
          jobCatalogLevel2Name: '仓储管理',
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
          id: `expectation-${titleMatchDifferentCodeId}`,
          userId: titleMatchDifferentCodeId,
          title: '客服专员',
          standardJobCode: null,
          standardJobName: '客服专员',
          jobCatalogLeafId: 'catalog-warehouse-manager',
          jobCatalogLevel1Name: '供应链',
          jobCatalogLevel2Name: '仓储管理',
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
      ],
    });

    const listPath = `/api/v1/enterprise/candidates/by-job?jobId=${jobId}&keyword=${encodeURIComponent('精确匹配候选人')}&page=1&pageSize=10`;
    assert.equal((await request<unknown>(runtime.baseUrl, listPath)).status, 401);
    assert.equal((await request<unknown>(runtime.baseUrl, listPath, { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);
    const list = await request<{ data: { items: Array<{ candidateId: string; matchType: string; updatedAt: string }>; jobOptions: Array<{ jobId: string }> } }>(
      runtime.baseUrl,
      `/api/v1/enterprise/candidates/by-job?jobId=${jobId}&page=1&pageSize=10`,
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(list.status, 200, JSON.stringify(list.body));
    assert.deepEqual(list.body.data.jobOptions.map((job) => job.jobId), [jobId]);
    assert.deepEqual(list.body.data.items.map((item) => item.candidateId), [candidateId, sameLevel2Id, sameLevel1Id]);
    assert.equal((list.body.data as { pagination: { totalItems: number } }).pagination.totalItems, 3);
    assert.deepEqual(list.body.data.items.map((item) => item.matchType), ['exact_leaf', 'same_level_2', 'same_level_1']);
    assert.match(list.body.data.items[0]?.updatedAt ?? '', /^\d{4}-\d{2}-\d{2}T/);
    const updatedAtSort = await request<{ data: { items: Array<{ candidateId: string; matchType: string }> } }>(
      runtime.baseUrl,
      `/api/v1/enterprise/candidates/by-job?jobId=${jobId}&sort=updated_at&page=1&pageSize=10`,
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(updatedAtSort.status, 200, JSON.stringify(updatedAtSort.body));
    assert.deepEqual(updatedAtSort.body.data.items.map((item) => item.candidateId), [candidateId, sameLevel2Id, sameLevel1Id]);
    assert.deepEqual(updatedAtSort.body.data.items.map((item) => item.matchType), ['exact_leaf', 'same_level_2', 'same_level_1']);

    const detailPath = `/api/v1/enterprise/candidates/by-job/${candidateId}`;
    assert.equal((await request<unknown>(runtime.baseUrl, detailPath)).status, 401);
    assert.equal((await request<unknown>(runtime.baseUrl, detailPath, { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);
    const detail = await request<{ data: { candidateId: string; mobile?: string; matchingJobs: Array<{ jobId: string; matchType: string }> } }>(
      runtime.baseUrl, detailPath, { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(detail.status, 200, JSON.stringify(detail.body));
    assert.equal(detail.body.data.candidateId, candidateId);
    assert.equal(detail.body.data.mobile, '138********');
    assert.deepEqual(detail.body.data.matchingJobs, [{ jobId, title: '客服经理', matchType: 'exact_leaf' }]);
    const sameLevel1Detail = await request<{ data: { matchingJobs: Array<{ jobId: string; matchType: string }> } }>(
      runtime.baseUrl,
      `/api/v1/enterprise/candidates/by-job/${sameLevel1Id}`,
      { headers: { authorization: `Bearer ${admin.token}` } },
    );
    assert.equal(sameLevel1Detail.status, 200, JSON.stringify(sameLevel1Detail.body));
    assert.deepEqual(sameLevel1Detail.body.data.matchingJobs, [{ jobId, title: '客服经理', matchType: 'same_level_1' }]);
    assert.equal((await request<unknown>(runtime.baseUrl, `/api/v1/enterprise/candidates/by-job/${missId}`, { headers: { authorization: `Bearer ${admin.token}` } })).status, 403);
    assert.equal((await request<unknown>(runtime.baseUrl, detailPath, { headers: { authorization: `Bearer ${other.token}` } })).status, 403);
  } finally {
    await runtime.prisma.miniappJobExpectation.deleteMany({ where: { userId: { in: [candidateId, missId, sameLevel2Id, sameLevel1Id, titleMatchDifferentCodeId] } } });
    await runtime.prisma.candidateProfile.deleteMany({ where: { userId: { in: [candidateId, missId, sameLevel2Id, sameLevel1Id, titleMatchDifferentCodeId] } } });
    await runtime.prisma.job.deleteMany({ where: { id: jobId } });
    await runtime.prisma.jobCatalogLeaf.deleteMany({ where: { id: { in: ['catalog-customer-manager', 'catalog-customer-supervisor', 'catalog-product-manager', 'catalog-warehouse-manager'] } } });
    await runtime.prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: [companyId, otherCompanyId] } } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accounts } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('enterprise candidate job search HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
