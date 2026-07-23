import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { JobStatus } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiFailure {
  success?: false;
  error?: {
    message?: string;
  } | string;
  message?: string;
  statusCode?: number;
}

interface JobPostingDto {
  jobId: string;
  title: string;
}

interface PageResponse<T> {
  items: T[];
  pagination: {
    totalItems: number;
  };
}

const DATABASE_URL = process.env.DATABASE_URL?.trim();

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required for miniapp public job advanced filter contract');

  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_DEV_SEED_DISABILITY_CERTIFICATION = '0';
  process.env.NUNYI_API_PERSISTENCE_MODE = 'prisma';
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

async function createMiniappSession(prisma: PrismaService, baseUrl: string, userId: string) {
  const password = 'AdvancedFilter2026';
  const hash = createPasswordHash(password);
  const phone = `1${String(Date.now()).slice(-10)}`;
  await prisma.authAccount.create({ data: { surface: 'miniapp', accountKey: `advanced-filter-${userId}`, phone, passwordHash: hash.passwordHash, passwordSalt: hash.passwordSalt, status: 'active', mustChangePassword: false, userId, displayName: userId } });
  const response = await requestJson<{ token: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password }) });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body.token;
}

function assertSuccess<T>({ status, body }: { status: number; body: ApiSuccess<T> | ApiFailure }): T {
  assert.equal(status >= 200 && status < 300, true, `expected 2xx response, got ${status}: ${JSON.stringify(body)}`);
  assert.equal(body.success, true);

  return (body as ApiSuccess<T>).data;
}

async function createApprovedCompanyProfile(
  prisma: PrismaService,
  input: { companyId: string; companyName: string; companyNature: string; companySize: string; latestUpdatedAt?: Date },
) {
  const now = input.latestUpdatedAt ?? new Date();
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `public-job-filter-company-${randomUUID()}`,
      auditType: 'company_onboarding',
      companyId: input.companyId,
      adminMobile: '13812345678',
      companyName: input.companyName,
      companyShortName: input.companyName,
      unifiedSocialCreditCode: `91330100${randomUUID().replaceAll('-', '').slice(0, 10)}`,
      legalPersonName: '负责人',
      companyNature: input.companyNature,
      companySize: input.companySize,
      industry: '互联网/软件/信息技术',
      registeredAddress: '杭州市西湖区筛选路 1 号',
      accessibilityTags: [],
      recruitmentContactName: '招聘负责人',
      recruitmentContactMobile: '13812345678',
      companyBenefits: [],
      authStatus: 'approved',
      status: 'approved',
      submittedAt: now,
      reviewedAt: now,
      latestUpdatedAt: now,
      uniqueKey: `public-job-filter-${input.companyId}-${randomUUID()}`,
    } as never,
  });
}

async function seedPublishedJob(
  prisma: PrismaService,
  input: { companyId: string; companyName: string; title: string; job: Record<string, unknown> },
) {
  const now = new Date();
  return prisma.job.create({
    data: {
      id: `public-job-filter-${randomUUID()}`,
      jobGroupId: `public-job-filter-group-${randomUUID()}`,
      companyId: input.companyId,
      companyName: input.companyName,
      title: input.title,
      salaryMode: 'range',
      salaryMin: 6000,
      salaryMax: 9000,
      salaryMonths: 12,
      headcount: 2,
      experienceRequirement: '1-3年',
      educationRequirement: '大专',
      tags: ['高级筛选'],
      accessibilityTags: ['无障碍办公'],
      description: '用于验证公开职位高级筛选运行时合同。',
      province: '浙江省',
      city: '杭州市',
      district: '西湖区',
      address: '公开职位高级筛选路 1 号',
      latitude: 30.2,
      longitude: 120.1,
      coordinateSystem: 'BD-09',
      status: JobStatus.Published,
      publishedAt: now,
      latestUpdatedAt: now,
      createdAt: now,
      updatedAt: now,
      ...input.job,
    } as never,
  });
}

async function main() {
  const firstCompanyId = `public-job-filter-a-${randomUUID()}`;
  const secondCompanyId = `public-job-filter-b-${randomUUID()}`;
  const firstCompanyName = '公开高级筛选甲企业';
  const secondCompanyName = '公开高级筛选乙企业';
  const title = `公开高级筛选职位-${Date.now()}`;
  const userId = `advanced-filter-user-${randomUUID()}`;
  const runtime = await createApp();

  try {
    const token = await createMiniappSession(runtime.prisma, runtime.baseUrl, userId);
    const authHeaders = { authorization: `Bearer ${token}`, 'x-miniapp-session-user-id': userId };
    await runtime.prisma.candidateProfile.create({
      data: { userId, resume: { userId, basicInfo: { highestEducation: '大专', workYears: '1-3年' }, expectedJob: { expectedTitle: '数据标注员', expectedCities: ['杭州市'] }, currentAddress: { address: '杭州市西湖区筛选路', longitude: 120.1, latitude: 30.2, coordinateSystem: 'BD-09' } } as never },
    });
    await createApprovedCompanyProfile(runtime.prisma, {
      companyId: firstCompanyId,
      companyName: firstCompanyName,
      companyNature: '民营企业',
      companySize: '100-499人',
    });
    await createApprovedCompanyProfile(runtime.prisma, {
      companyId: secondCompanyId,
      companyName: secondCompanyName,
      companyNature: '国有企业',
      companySize: '1000人以上',
    });

    await seedPublishedJob(runtime.prisma, {
      companyId: firstCompanyId,
      companyName: firstCompanyName,
      title,
      job: {
        salaryMin: 7000,
        salaryMax: 10000,
        salaryMonths: 13,
        experienceRequirement: '1-3年',
        educationRequirement: '大专',
        disabilityType: '肢体残疾',
        disabilityLevel: '三级',
        publishedAt: new Date('2026-07-23T10:01:00.000Z'),
        latestUpdatedAt: new Date('2026-07-23T10:01:00.000Z'),
      },
    });
    await seedPublishedJob(runtime.prisma, {
      companyId: firstCompanyId,
      companyName: firstCompanyName,
      title: `${title}-page-2`,
      job: {
        salaryMin: 7000,
        salaryMax: 10000,
        salaryMonths: 13,
        experienceRequirement: '1-3年',
        educationRequirement: '大专',
        disabilityType: '肢体残疾',
        disabilityLevel: '三级',
        publishedAt: new Date('2026-07-23T10:02:00.000Z'),
        latestUpdatedAt: new Date('2026-07-23T10:02:00.000Z'),
      },
    });
    await seedPublishedJob(runtime.prisma, {
      companyId: firstCompanyId,
      companyName: firstCompanyName,
      title: `${title}-page-3`,
      job: {
        salaryMin: 7000,
        salaryMax: 10000,
        salaryMonths: 13,
        experienceRequirement: '1-3年',
        educationRequirement: '大专',
        disabilityType: '肢体残疾',
        disabilityLevel: '三级',
        publishedAt: new Date('2026-07-23T10:03:00.000Z'),
        latestUpdatedAt: new Date('2026-07-23T10:03:00.000Z'),
      },
    });
    await seedPublishedJob(runtime.prisma, {
      companyId: secondCompanyId,
      companyName: secondCompanyName,
      title: `${title}-other`,
      job: {
        salaryMin: 12000,
        salaryMax: 15000,
        salaryMonths: 13,
        experienceRequirement: '3-5年',
        educationRequirement: '本科',
        disabilityType: '听力残疾',
        disabilityLevel: '二级',
      },
    });

    const filtered = assertSuccess<PageResponse<JobPostingDto>>(
      await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
        runtime.baseUrl,
        `/api/v1/miniapp/jobs?keyword=${encodeURIComponent(title)}&city=${encodeURIComponent('杭州市')}&experienceRequirement=${encodeURIComponent('1-3年')}&educationRequirement=${encodeURIComponent('大专')}&salaryRange=${encodeURIComponent('5K-10K')}&companyNature=${encodeURIComponent('私营')}&companySize=${encodeURIComponent('100-500人')}&disabilityType=${encodeURIComponent('肢体残疾')}&disabilityLevel=${encodeURIComponent('3级及以下')}&page=2&pageSize=1`,
      ),
    );
    assert.equal(filtered.pagination.totalItems, 3);
    assert.equal(filtered.items.length, 1);
    assert.equal(filtered.items[0]?.title, `${title}-page-2`);

    for (const sort of ['latest', 'nearby', 'recommended']) {
      const result = assertSuccess<PageResponse<JobPostingDto>>(
        await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
          runtime.baseUrl,
          `/api/v1/miniapp/jobs?sort=${sort}&keyword=${encodeURIComponent(title)}&city=${encodeURIComponent('杭州市')}&experienceRequirement=${encodeURIComponent('1-3年')}&educationRequirement=${encodeURIComponent('大专')}&salaryRange=${encodeURIComponent('5K-10K')}&companyNature=${encodeURIComponent('私营')}&companySize=${encodeURIComponent('100-500人')}&disabilityType=${encodeURIComponent('肢体残疾')}&disabilityLevel=${encodeURIComponent('3级及以下')}&page=2&pageSize=1`,
          { headers: authHeaders },
        ),
      );
      assert.equal(result.pagination.totalItems, 3, sort);
      assert.equal(result.items.length, 1, sort);
      assert.equal(result.items[0]?.title, `${title}-page-2`, sort);
    }

    await createApprovedCompanyProfile(runtime.prisma, {
      companyId: firstCompanyId,
      companyName: firstCompanyName,
      companyNature: '国有企业',
      companySize: '1000人以上',
      latestUpdatedAt: new Date('2030-01-01T00:00:00.000Z'),
    });
    for (const sort of ['latest', 'nearby', 'recommended']) {
      const result = assertSuccess<PageResponse<JobPostingDto>>(
        await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
          runtime.baseUrl,
          `/api/v1/miniapp/jobs?sort=${sort}&keyword=${encodeURIComponent(title)}&companyNature=${encodeURIComponent('私营')}&companySize=${encodeURIComponent('100-500人')}&page=1&pageSize=1`,
          { headers: authHeaders },
        ),
      );
      assert.equal(result.pagination.totalItems, 0, `${sort} latest approved profile`);
      assert.equal(result.items.length, 0, `${sort} latest approved profile`);
    }

    const invalidCompanyNature = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?companyNature=${encodeURIComponent('民营企业')}`,
    );
    assert.equal(invalidCompanyNature.status, 400);

    const invalidCompanySize = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?companySize=${encodeURIComponent('100-499人')}`,
    );
    assert.equal(invalidCompanySize.status, 400);

    const invalidDisabilityType = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?disabilityType=${encodeURIComponent('未知残障')}`,
    );
    assert.equal(invalidDisabilityType.status, 400);

    const invalidDisabilityLevel = await requestJson<ApiSuccess<PageResponse<JobPostingDto>> | ApiFailure>(
      runtime.baseUrl,
      `/api/v1/miniapp/jobs?disabilityLevel=${encodeURIComponent('三级')}`,
    );
    assert.equal(invalidDisabilityLevel.status, 400);
  } finally {
    await runtime.app.close();
  }
}

void main().then(() => {
  console.log('miniapp public job advanced filter HTTP contract passed');
});
