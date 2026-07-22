import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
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
    experienceRequirement: string;
    educationRequirement: string;
    publishedAt: string;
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

function authHeaders(token: string, userId: string, extra: Record<string, string> = {}) {
  return {
    authorization: `Bearer ${token}`,
    'x-miniapp-session-user-id': userId,
    ...extra,
  };
}

async function createMiniappSession(
  prisma: PrismaService,
  baseUrl: string,
  input: { accountKey: string; userId: string; phone: string },
) {
  const password = 'NearbySort2026';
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
  city: string;
  longitude: number;
  latitude: number;
  coordinateSystem?: string;
  experienceRequirement: string;
  educationRequirement: string;
  publishedAt: Date;
}) {
  return {
    id: input.id,
    jobGroupId: `group-${input.id}`,
    companyId: input.companyId,
    companyName: input.companyName,
    publisherAccountId: `publisher-${input.companyId}`,
    title: input.title,
    salaryMode: 'range',
    salaryMin: 6000,
    salaryMax: 9000,
    salaryMonths: 12,
    headcount: 1,
    experienceRequirement: input.experienceRequirement,
    educationRequirement: input.educationRequirement,
    tags: [],
    accessibilityTags: [],
    benefits: [],
    description: '用于公开职位 nearby 排序 PostgreSQL HTTP 合同。',
    province: '浙江省',
    city: input.city,
    district: '西湖区',
    address: `${input.id} 号`,
    latitude: input.latitude,
    longitude: input.longitude,
    coordinateSystem: input.coordinateSystem ?? 'BD-09',
    status: 'published',
    rejectReason: null,
    submittedAt: new Date('2026-07-22T07:00:00.000Z'),
    reviewedAt: new Date('2026-07-22T07:30:00.000Z'),
    publishedAt: input.publishedAt,
    offlineAt: null,
    currentAuditTaskId: null,
    latestUpdatedAt: input.publishedAt,
  };
}

async function main() {
  const suffix = randomUUID();
  const titlePrefix = `附近排序合同-${suffix.slice(0, 8)}`;
  const accountKeys = {
    a: `nearby-miniapp-a-${suffix}`,
    b: `nearby-miniapp-b-${suffix}`,
    missing: `nearby-miniapp-missing-${suffix}`,
    invalid: `nearby-miniapp-invalid-${suffix}`,
  };
  const userIds = {
    a: `nearby-user-a-${suffix}`,
    b: `nearby-user-b-${suffix}`,
    missing: `nearby-user-missing-${suffix}`,
    invalid: `nearby-user-invalid-${suffix}`,
  };
  const jobIds = {
    a1: `nearby-job-a1-${suffix}`,
    a2: `nearby-job-a2-${suffix}`,
    a3: `nearby-job-a3-${suffix}`,
    a4: `nearby-job-a4-${suffix}`,
    b1: `nearby-job-b1-${suffix}`,
    invalid: `nearby-job-invalid-${suffix}`,
    invalidLongitude: `nearby-job-invalid-longitude-${suffix}`,
    invalidLatitude: `nearby-job-invalid-latitude-${suffix}`,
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
    const sessionMissing = await createMiniappSession(runtime.prisma, runtime.baseUrl, {
      accountKey: accountKeys.missing,
      userId: userIds.missing,
      phone: `1${String(Date.now() + 2).slice(-10)}`,
    });
    const sessionInvalid = await createMiniappSession(runtime.prisma, runtime.baseUrl, {
      accountKey: accountKeys.invalid,
      userId: userIds.invalid,
      phone: `1${String(Date.now() + 3).slice(-10)}`,
    });

    await runtime.prisma.candidateProfile.createMany({
      data: [
        {
          userId: userIds.a,
          resume: {
            userId: userIds.a,
            currentAddress: {
              address: '浙江省杭州市西湖区暖益路 100 号',
              longitude: 120.1,
              latitude: 30.2,
              coordinateSystem: 'BD-09',
            },
          } as never,
        },
        {
          userId: userIds.b,
          resume: {
            userId: userIds.b,
            currentAddress: {
              address: '浙江省宁波市海曙区暖益路 300 号',
              longitude: 120.3,
              latitude: 30.2,
              coordinateSystem: 'BD-09',
            },
          } as never,
        },
        {
          userId: userIds.invalid,
          resume: {
            userId: userIds.invalid,
            currentAddress: {
              address: '浙江省杭州市西湖区坐标异常地址',
              longitude: 120.1,
              latitude: 30.2,
              coordinateSystem: 'GCJ-02',
            },
          } as never,
        },
      ],
    });

    await runtime.prisma.job.createMany({
      data: [
        jobData({
          id: jobIds.a1,
          companyId: `company-a-${suffix}`,
          companyName: '杭州暖益科技 A',
          title: `${titlePrefix}-杭州数据岗位 1`,
          city: '杭州市',
          longitude: 120.1005,
          latitude: 30.2,
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T10:00:00.000Z'),
        }),
        jobData({
          id: jobIds.a2,
          companyId: `company-a-${suffix}`,
          companyName: '杭州暖益科技 A',
          title: `${titlePrefix}-杭州数据岗位 2`,
          city: '杭州市',
          longitude: 120.101,
          latitude: 30.2,
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T09:00:00.000Z'),
        }),
        jobData({
          id: jobIds.a3,
          companyId: `company-b-${suffix}`,
          companyName: '杭州暖益科技 B',
          title: `${titlePrefix}-杭州数据岗位 3`,
          city: '杭州市',
          longitude: 120.101,
          latitude: 30.2,
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T08:00:00.000Z'),
        }),
        jobData({
          id: jobIds.a4,
          companyId: `company-c-${suffix}`,
          companyName: '杭州暖益科技 C',
          title: `${titlePrefix}-杭州客服岗位`,
          city: '杭州市',
          longitude: 120.11,
          latitude: 30.2,
          experienceRequirement: '不限',
          educationRequirement: '高中',
          publishedAt: new Date('2026-07-22T07:00:00.000Z'),
        }),
        jobData({
          id: jobIds.b1,
          companyId: `company-d-${suffix}`,
          companyName: '宁波暖益科技 D',
          title: `${titlePrefix}-宁波运营岗位`,
          city: '宁波市',
          longitude: 120.299,
          latitude: 30.2,
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T11:00:00.000Z'),
        }),
        jobData({
          id: jobIds.invalid,
          companyId: `company-e-${suffix}`,
          companyName: '异常坐标企业',
          title: `${titlePrefix}-异常坐标岗位`,
          city: '杭州市',
          longitude: 120.1002,
          latitude: 30.2,
          coordinateSystem: 'GCJ-02',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T12:00:00.000Z'),
        }),
        jobData({
          id: jobIds.invalidLongitude,
          companyId: `company-f-${suffix}`,
          companyName: '越界经度企业',
          title: `${titlePrefix}-越界经度岗位`,
          city: '杭州市',
          longitude: 181,
          latitude: 30.2,
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T12:10:00.000Z'),
        }),
        jobData({
          id: jobIds.invalidLatitude,
          companyId: `company-g-${suffix}`,
          companyName: '越界纬度企业',
          title: `${titlePrefix}-越界纬度岗位`,
          city: '杭州市',
          longitude: 120.1002,
          latitude: 91,
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T12:20:00.000Z'),
        }),
      ],
    });

    const anonymous = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=nearby&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
    );
    assert.equal(anonymous.status, 401, JSON.stringify(anonymous.body));
    assert.equal(anonymous.body.error?.code, 'AUTH_MINIAPP_SESSION_REQUIRED');

    const missingAddress = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=nearby&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
      { headers: authHeaders(sessionMissing.token, sessionMissing.userId) },
    );
    assert.equal(missingAddress.status, 409, JSON.stringify(missingAddress.body));
    assert.equal(missingAddress.body.error?.code, 'PUBLIC_JOB_NEARBY_ADDRESS_REQUIRED');

    const invalidAddress = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=nearby&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
      { headers: authHeaders(sessionInvalid.token, sessionInvalid.userId) },
    );
    assert.equal(invalidAddress.status, 409, JSON.stringify(invalidAddress.body));
    assert.equal(invalidAddress.body.error?.code, 'PUBLIC_JOB_NEARBY_ADDRESS_INVALID');

    const firstPageA = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=nearby&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2&longitude=1&latitude=1`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(firstPageA.status, 200, JSON.stringify(firstPageA.body));
    assert.deepEqual(firstPageA.body.data.items.map((item) => item.jobId), [jobIds.a1, jobIds.a2]);

    const secondPageA = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=nearby&keyword=${encodeURIComponent(titlePrefix)}&page=2&pageSize=2`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(secondPageA.status, 200, JSON.stringify(secondPageA.body));
    assert.deepEqual(secondPageA.body.data.items.map((item) => item.jobId), [jobIds.a3, jobIds.a4]);

    const comboPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=nearby&keyword=${encodeURIComponent(`${titlePrefix}-杭州数据`)}` +
        `&city=${encodeURIComponent('杭州市')}&experienceRequirement=${encodeURIComponent('1-3年')}` +
        `&educationRequirement=${encodeURIComponent('大专')}&page=2&pageSize=1`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(comboPage.status, 200, JSON.stringify(comboPage.body));
    assert.deepEqual(comboPage.body.data.items.map((item) => item.jobId), [jobIds.a2]);
    assert.equal(comboPage.body.data.pagination.totalItems, 3);

    const firstPageB = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=nearby&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
      { headers: authHeaders(sessionB.token, sessionB.userId) },
    );
    assert.equal(firstPageB.status, 200, JSON.stringify(firstPageB.body));
    assert.deepEqual(firstPageB.body.data.items.map((item) => item.jobId), [jobIds.b1, jobIds.a4]);

    const forgedHeader = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=nearby&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
      { headers: authHeaders(sessionA.token, sessionB.userId) },
    );
    assert.equal(forgedHeader.status, 200, JSON.stringify(forgedHeader.body));
    assert.deepEqual(forgedHeader.body.data.items.map((item) => item.jobId), [jobIds.a1, jobIds.a2]);

    const allVisibleA = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=nearby&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=20`,
      { headers: authHeaders(sessionA.token, sessionA.userId) },
    );
    assert.equal(allVisibleA.status, 200, JSON.stringify(allVisibleA.body));
    assert.equal(allVisibleA.body.data.pagination.totalItems, 5);
    assert.equal(allVisibleA.body.data.items.some((item) => item.jobId === jobIds.invalid), false);
    assert.equal(allVisibleA.body.data.items.some((item) => item.jobId === jobIds.invalidLongitude), false);
    assert.equal(allVisibleA.body.data.items.some((item) => item.jobId === jobIds.invalidLatitude), false);
  } finally {
    await runtime.prisma.job.deleteMany({ where: { id: { contains: suffix } } });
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

void main().then(() => console.log('miniapp public job nearby sort postgres http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
