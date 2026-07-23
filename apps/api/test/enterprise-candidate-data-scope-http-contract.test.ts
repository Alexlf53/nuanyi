import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiErrorBody {
  success: false;
  error: { code: string; message: string };
}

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

async function enterpriseToken(prisma: PrismaService, baseUrl: string, companyId: string) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `candidate-scope-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });
  const role = await prisma.rbacRole.findFirstOrThrow({
    where: { surface: 'enterprise', code: 'enterprise_admin' },
  });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });

  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

function jobData(id: string, companyId: string) {
  return {
    id,
    jobGroupId: `group-${id}`,
    companyId,
    companyName: '候选人范围合同企业',
    publisherAccountId: `publisher-${companyId}`,
    title: '客服专员',
    standardJobCode: 'OCC-CS-001',
    standardJobName: '售后客服专员',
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
    description: '候选人数据范围 HTTP 合同职位。',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '测试路 1 号',
    latitude: 30.2,
    longitude: 120.1,
    coordinateSystem: 'BD-09',
    status: 'published',
    rejectReason: null,
    submittedAt: new Date('2026-07-23T07:00:00.000Z'),
    reviewedAt: new Date('2026-07-23T07:30:00.000Z'),
    publishedAt: new Date('2026-07-23T08:00:00.000Z'),
    offlineAt: null,
    currentAuditTaskId: null,
    latestUpdatedAt: new Date('2026-07-23T09:00:00.000Z'),
  };
}

export async function runEnterpriseCandidateDataScopeHttpContract() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const suffix = randomUUID();
  const companyId = `candidate-scope-company-${suffix}`;
  const otherCompanyId = `candidate-scope-other-${suffix}`;
  const jobId = `candidate-scope-job-${suffix}`;
  const applicationId = `candidate-scope-application-${suffix}`;
  const candidateId = `candidate-scope-user-${suffix}`;
  const runtime = await boot();
  const accounts: string[] = [];

  try {
    const owner = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyId);
    const other = await enterpriseToken(runtime.prisma, runtime.baseUrl, otherCompanyId);
    accounts.push(owner.accountId, other.accountId);
    await runtime.prisma.job.create({ data: jobData(jobId, companyId) });
    await runtime.prisma.application.create({
      data: {
        id: applicationId,
        userId: candidateId,
        companyId,
        companyName: '候选人范围合同企业',
        jobId,
        jobGroupId: `group-${jobId}`,
        jobTitle: '客服专员',
        resumeSnapshotId: `resume-${suffix}`,
        resumeSnapshot: {
          resumeId: `resume-${suffix}`,
          userId: candidateId,
          basicInfo: { name: '投递范围候选人', mobile: '13812345678', highestEducation: '大专', workYears: '1-3年' },
          disabilityInfo: {},
          jobExpectations: [{ expectationId: 'expectation-1', title: '客服专员', cities: ['杭州市'] }],
          experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
          accessibilityTags: [],
          attachments: [],
          completenessScore: 100,
          missingRequiredFields: [],
          updatedAt: '2026-07-23T09:00:00.000Z',
        },
        status: 'submitted',
        statusSource: 'miniapp',
        sourceOperator: null,
        submittedAt: new Date('2026-07-23T09:00:00.000Z'),
        viewedAt: null,
      },
    });

    const ownerList = await request<{ data: { items: Array<{ candidateId: string }> } }>(
      runtime.baseUrl,
      '/api/v1/enterprise/candidates?page=1&pageSize=10',
      { headers: { authorization: `Bearer ${owner.token}` } },
    );
    assert.equal(ownerList.status, 200, JSON.stringify(ownerList.body));
    assert.deepEqual(ownerList.body.data.items.map((item) => item.candidateId), [candidateId]);

    const crossCompanyDetail = await request<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/enterprise/candidates/${candidateId}`,
      { headers: { authorization: `Bearer ${other.token}` } },
    );
    assert.equal(crossCompanyDetail.status, 403);
    assert.deepEqual(crossCompanyDetail.body, {
      success: false,
      error: { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' },
    });

    const missingDetail = await request<ApiErrorBody>(
      runtime.baseUrl,
      '/api/v1/enterprise/candidates/missing-candidate',
      { headers: { authorization: `Bearer ${owner.token}` } },
    );
    assert.equal(missingDetail.status, 404);
  } finally {
    await runtime.prisma.application.deleteMany({ where: { id: applicationId } });
    await runtime.prisma.job.deleteMany({ where: { id: jobId } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accounts } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

if (process.argv[1]?.endsWith('enterprise-candidate-data-scope-http-contract.test.ts')) {
  void runEnterpriseCandidateDataScopeHttpContract().then(() => {
    console.log('enterprise candidate data scope http contract passed');
  }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
