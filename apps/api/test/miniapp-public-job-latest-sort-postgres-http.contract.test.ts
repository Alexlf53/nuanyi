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
    distanceText?: string;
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

async function createMiniappToken(prisma: PrismaService, baseUrl: string, suffix: string) {
  const phone = `1${String(Date.now())}${suffix.replace(/\D/g, '').padEnd(10, '0')}`.slice(0, 11);
  const password = 'LatestSort2026';
  const hash = createPasswordHash(password);

  await prisma.authAccount.create({
    data: {
      surface: 'miniapp',
      accountKey: `latest-sort-miniapp-${suffix}`,
      phone,
      passwordHash: hash.passwordHash,
      passwordSalt: hash.passwordSalt,
      status: 'active',
      mustChangePassword: false,
      userId: `latest-sort-user-${suffix}`,
    },
  });

  const login = await request<{ token: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone, password }),
  });

  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { token: login.body.token, phone };
}

function jobData(input: {
  id: string;
  title: string;
  status: string;
  city: string;
  experienceRequirement: string;
  educationRequirement: string;
  publishedAt: Date | null;
  latestUpdatedAt: Date;
}) {
  return {
    id: input.id,
    jobGroupId: `group-${input.id}`,
    companyId: 'company-latest-sort',
    companyName: '公开职位排序公司',
    publisherAccountId: 'enterprise-latest-sort',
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
    description: '用于锁定公开职位 latest 排序 HTTP 合同。',
    province: '浙江省',
    city: input.city,
    district: '西湖区',
    address: `${input.id} 号`,
    latitude: 30.223344,
    longitude: 120.223344,
    status: input.status,
    rejectReason: null,
    submittedAt: new Date('2026-07-22T07:00:00.000Z'),
    reviewedAt: new Date('2026-07-22T07:30:00.000Z'),
    publishedAt: input.publishedAt,
    offlineAt: null,
    currentAuditTaskId: null,
    latestUpdatedAt: input.latestUpdatedAt,
    deletedAt: null,
    archivedAt: null,
  };
}

async function main() {
  const suffix = randomUUID();
  const accountKey = `latest-sort-miniapp-${suffix.replace(/-/g, '')}`;
  const titlePrefix = `排序合同-${suffix.slice(0, 8)}`;
  const runtime = await boot();
  try {
    const session = await createMiniappToken(runtime.prisma, runtime.baseUrl, suffix.replace(/-/g, ''));
    await runtime.prisma.candidateProfile.create({
      data: {
        userId: `latest-sort-user-${suffix.replace(/-/g, '')}`,
        resume: {
          userId: `latest-sort-user-${suffix.replace(/-/g, '')}`,
          currentAddress: {
            address: '浙江省杭州市西湖区暖益路 100 号',
            longitude: 120.223,
            latitude: 30.223,
            coordinateSystem: 'BD-09',
          },
        } as never,
      },
    });
    const visibleIds = [
      `job-latest-top-${suffix}`,
      `job-latest-same-a-${suffix}`,
      `job-latest-same-b-${suffix}`,
      `job-latest-page2-${suffix}`,
      `job-latest-old-${suffix}`,
    ];
    const hiddenIds = [
      `job-latest-approved-${suffix}`,
      `job-latest-missing-published-${suffix}`,
      `job-latest-draft-${suffix}`,
    ];

    await runtime.prisma.job.createMany({
      data: [
        jobData({
          id: visibleIds[0],
          title: `${titlePrefix}-杭州数据岗位 1`,
          status: 'published',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T10:00:00.000Z'),
          latestUpdatedAt: new Date('2026-07-22T10:00:00.000Z'),
        }),
        jobData({
          id: visibleIds[1],
          title: `${titlePrefix}-杭州数据岗位 2`,
          status: 'published',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T09:00:00.000Z'),
          latestUpdatedAt: new Date('2026-07-22T09:00:00.000Z'),
        }),
        jobData({
          id: visibleIds[2],
          title: `${titlePrefix}-杭州数据岗位 3`,
          status: 'published',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T09:00:00.000Z'),
          latestUpdatedAt: new Date('2026-07-22T12:30:00.000Z'),
        }),
        jobData({
          id: visibleIds[3],
          title: `${titlePrefix}-杭州客服岗位`,
          status: 'published',
          city: '杭州市',
          experienceRequirement: '不限',
          educationRequirement: '高中',
          publishedAt: new Date('2026-07-22T08:00:00.000Z'),
          latestUpdatedAt: new Date('2026-07-22T08:00:00.000Z'),
        }),
        jobData({
          id: visibleIds[4],
          title: `${titlePrefix}-杭州数据岗位 4`,
          status: 'published',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T07:00:00.000Z'),
          latestUpdatedAt: new Date('2026-07-22T07:00:00.000Z'),
        }),
        jobData({
          id: hiddenIds[0],
          title: `${titlePrefix}-审核通过未上架职位`,
          status: 'approved',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: new Date('2026-07-22T11:00:00.000Z'),
          latestUpdatedAt: new Date('2026-07-22T13:00:00.000Z'),
        }),
        jobData({
          id: hiddenIds[1],
          title: `${titlePrefix}-缺少发布时间职位`,
          status: 'published',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: null,
          latestUpdatedAt: new Date('2026-07-22T14:00:00.000Z'),
        }),
        jobData({
          id: hiddenIds[2],
          title: `${titlePrefix}-草稿职位`,
          status: 'draft',
          city: '杭州市',
          experienceRequirement: '1-3年',
          educationRequirement: '大专',
          publishedAt: null,
          latestUpdatedAt: new Date('2026-07-22T15:00:00.000Z'),
        }),
      ],
    });

    const anonymousFirstPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=latest&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
    );
    assert.equal(anonymousFirstPage.status, 200, JSON.stringify(anonymousFirstPage.body));
    assert.equal(anonymousFirstPage.body.success, true);
    assert.deepEqual(anonymousFirstPage.body.data.items.map((item) => item.jobId), [visibleIds[0], visibleIds[1]]);

    const firstPage = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=latest&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=2`,
      { headers: { authorization: `Bearer ${session.token}` } },
    );
    assert.equal(firstPage.status, 200, JSON.stringify(firstPage.body));
    assert.equal(firstPage.body.success, true);
    assert.deepEqual(firstPage.body.data.items.map((item) => item.jobId), [visibleIds[0], visibleIds[1]]);
    assert.match(firstPage.body.data.items[0].distanceText ?? '', /^\d+(\.\d+)?(米|千米)$/);

    const secondPageBeforeUpdate = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=latest&keyword=${encodeURIComponent(titlePrefix)}&page=2&pageSize=2`,
      { headers: { authorization: `Bearer ${session.token}` } },
    );
    assert.equal(secondPageBeforeUpdate.status, 200, JSON.stringify(secondPageBeforeUpdate.body));
    assert.deepEqual(secondPageBeforeUpdate.body.data.items.map((item) => item.jobId), [visibleIds[2], visibleIds[3]]);

    const comboPageTwo = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=latest&keyword=${encodeURIComponent(`${titlePrefix}-杭州数据`)}` +
        `&city=${encodeURIComponent('杭州市')}&experienceRequirement=${encodeURIComponent('1-3年')}` +
        `&educationRequirement=${encodeURIComponent('大专')}&page=2&pageSize=1`,
      { headers: { authorization: `Bearer ${session.token}` } },
    );
    assert.equal(comboPageTwo.status, 200, JSON.stringify(comboPageTwo.body));
    assert.deepEqual(comboPageTwo.body.data.items.map((item) => item.jobId), [visibleIds[1]]);
    assert.equal(comboPageTwo.body.data.pagination.totalItems, 4);

    await runtime.prisma.job.update({
      where: { id: visibleIds[4] },
      data: {
        title: `${titlePrefix}-杭州数据岗位 4（已编辑）`,
        updatedAt: new Date('2026-07-22T18:00:00.000Z'),
        latestUpdatedAt: new Date('2026-07-22T18:00:00.000Z'),
      },
    });

    const secondPageAfterUpdate = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=latest&keyword=${encodeURIComponent(titlePrefix)}&page=2&pageSize=2`,
      { headers: { authorization: `Bearer ${session.token}` } },
    );
    assert.equal(secondPageAfterUpdate.status, 200, JSON.stringify(secondPageAfterUpdate.body));
    assert.deepEqual(secondPageAfterUpdate.body.data.items.map((item) => item.jobId), [visibleIds[2], visibleIds[3]]);

    const thirdPageAfterUpdate = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=latest&keyword=${encodeURIComponent(titlePrefix)}&page=3&pageSize=2`,
      { headers: { authorization: `Bearer ${session.token}` } },
    );
    assert.equal(thirdPageAfterUpdate.status, 200, JSON.stringify(thirdPageAfterUpdate.body));
    assert.deepEqual(thirdPageAfterUpdate.body.data.items.map((item) => item.jobId), [visibleIds[4]]);

    const allVisible = await request<ApiSuccess<PublicJobListResponse> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?sort=latest&keyword=${encodeURIComponent(titlePrefix)}&page=1&pageSize=20`,
      { headers: { authorization: `Bearer ${session.token}` } },
    );
    assert.equal(allVisible.status, 200, JSON.stringify(allVisible.body));
    assert.equal(
      allVisible.body.data.items.some((item) => hiddenIds.includes(item.jobId)),
      false,
    );
  } finally {
    const prisma = runtime.prisma;
    await prisma.job.deleteMany({ where: { id: { contains: suffix } } });
    const account = await prisma.authAccount.findFirst({ where: { accountKey }, select: { id: true } });
    if (account) {
      await prisma.authSession.deleteMany({ where: { accountId: account.id } });
    }
    await prisma.authAccount.deleteMany({ where: { accountKey } });
    await prisma.candidateProfile.deleteMany({ where: { userId: `latest-sort-user-${suffix.replace(/-/g, '')}` } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => console.log('miniapp public job latest sort postgres http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
