import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import {
  getMockLocationGeocodingCalls,
  resetMockLocationGeocodingProviderState,
  seedMockLocationGeocodingProviderState,
} from '../src/modules/foundation/location/location-geocoding.provider';

type JobResponse = {
  jobId: string;
  title: string;
  jobCatalogLeafId?: string;
  companyId: string;
  companyName: string;
  province: string;
  city: string;
  district?: string;
  address: string;
  longitude: number;
  latitude: number;
  coordinateSystem?: 'BD-09';
};

async function boot() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NODE_ENV = 'test';
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER = 'mock';
  resetMockLocationGeocodingProviderState();
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, url: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function json<T>(url: string, path: string, init?: RequestInit) {
  const response = await fetch(`${url}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function createEnterpriseSession(prisma: PrismaService, url: string, companyId: string) {
  const phone = `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`;
  const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: 'enterprise_admin' } });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `job-location-${companyId}`,
      phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
    select: { id: true },
  });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await json<{ token: string }>(url, '/api/v1/enterprise/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { token: login.body.token, accountId: account.id };
}

async function createAdminSession(prisma: PrismaService, url: string) {
  const phone = `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`;
  const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({
    where: { surface: 'platform', code: 'platform_admin' },
  });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `job-location-admin-${randomUUID()}`,
      phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
    },
    select: { id: true },
  });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await json<{ token: string }>(url, '/api/v1/admin/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ credential: phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { token: login.body.token, accountId: account.id };
}

async function createApprovedOnboarding(prisma: PrismaService, companyId: string, companyName: string) {
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({ data: { id: `job-location-onboarding-${randomUUID()}`, auditType: 'company_onboarding', companyId, adminMobile: '13812345678', companyName, unifiedSocialCreditCode: `credit-${randomUUID()}`, legalPersonName: '负责人', companyNature: 'private', industry: 'internet', registeredAddress: '杭州市西湖区', accessibilityTags: [], recruitmentContactName: '招聘负责人', recruitmentContactMobile: '13812345678', companyBenefits: [], authStatus: 'approved', status: 'approved', submittedAt: now, latestUpdatedAt: now, uniqueKey: `job-location-${randomUUID()}` } });
}

function headers(token: string) {
  return {
    'content-type': 'application/json',
    authorization: `Bearer ${token}`,
  };
}

async function main() {
  const suffix = randomUUID();
  const companyA = `job-location-company-a-${suffix}`;
  const companyB = `job-location-company-b-${suffix}`;
  let adminAccountId: string | undefined;
  let runtime = await boot();
  try {
    const sessionA = await createEnterpriseSession(runtime.prisma, runtime.url, companyA);
    const sessionB = await createEnterpriseSession(runtime.prisma, runtime.url, companyB);
    const admin = await createAdminSession(runtime.prisma, runtime.url);
    adminAccountId = admin.accountId;
    await createApprovedOnboarding(runtime.prisma, companyA, '职位审核真实公司全称');
    await createApprovedOnboarding(runtime.prisma, companyB, '职位审核隔离公司全称');

    const firstLookupAddress = '浙江省杭州市西湖区文三路 90 号';
    const municipalityLookupAddress = '天津市市辖区和平区海澜北二街8号';
    const failingLookupAddress = '浙江省杭州市西湖区上游失败路 500 号';
    seedMockLocationGeocodingProviderState([
      { address: firstLookupAddress, city: '杭州市', outcome: { type: 'success', longitude: 120.111111, latitude: 30.222222 } },
      { address: municipalityLookupAddress, city: '天津市', outcome: { type: 'success', longitude: 117.221467, latitude: 39.12339 } },
      { address: failingLookupAddress, city: '杭州市', outcome: { type: 'upstream_unavailable', message: 'mock upstream unavailable' } },
    ]);

    const created = await json<{ success: true; data: JobResponse }>(runtime.url, '/api/v1/enterprise/jobs/drafts', {
      method: 'POST',
      headers: headers(sessionA.token),
      body: JSON.stringify({
        title: '前端伪造标题',
        jobCatalogLeafId: 'JC-001-001-001',
        salaryMode: 'range',
        salaryRange: { min: 6000, max: 8000, months: 12 },
        headcount: 1,
        experienceRequirement: '不限',
        educationRequirement: '不限',
        description: '职位地址由服务端解析坐标',
        province: '浙江省',
        city: '杭州市',
        district: '西湖区',
        address: '文三路 90 号',
      }),
    });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    assert.deepEqual(created.body.data, {
      ...created.body.data,
      title: 'Java',
      jobCatalogLeafId: 'JC-001-001-001',
      companyId: companyA,
      companyName: '职位审核真实公司全称',
      province: '浙江省',
      city: '杭州市',
      district: '西湖区',
      address: '文三路 90 号',
      longitude: 120.111111,
      latitude: 30.222222,
      coordinateSystem: 'BD-09',
    });
    assert.deepEqual(getMockLocationGeocodingCalls(), [{ address: firstLookupAddress, city: '杭州市' }]);

    const municipalityCreated = await json<{ success: true; data: JobResponse }>(runtime.url, '/api/v1/enterprise/jobs/drafts', {
      method: 'POST',
      headers: headers(sessionA.token),
      body: JSON.stringify({
        title: '直辖市职位',
        jobCatalogLeafId: 'JC-001-001-001',
        salaryMode: 'range',
        salaryRange: { min: 6000, max: 8000, months: 12 },
        headcount: 1,
        experienceRequirement: '不限',
        educationRequirement: '不限',
        description: '直辖市坐标解析',
        province: '天津市',
        city: '市辖区',
        district: '和平区',
        address: '海澜北二街8号',
      }),
    });
    assert.equal(municipalityCreated.status, 201, JSON.stringify(municipalityCreated.body));
    assert.equal(municipalityCreated.body.data.city, '市辖区');
    assert.deepEqual(getMockLocationGeocodingCalls(), [
      { address: firstLookupAddress, city: '杭州市' },
      { address: municipalityLookupAddress, city: '天津市' },
    ]);

    const updatedWithoutAddressChange = await json<{ success: true; data: JobResponse }>(
      runtime.url,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: headers(sessionA.token),
        body: JSON.stringify({
          jobId: created.body.data.jobId,
          title: '地理编码职位-更新标题',
          salaryMode: 'range',
          salaryRange: { min: 6500, max: 8500, months: 12 },
          headcount: 2,
          experienceRequirement: '1年以内',
          educationRequirement: '不限',
          description: '同地址不应重复解析',
          province: '浙江省',
          city: '杭州市',
          district: '西湖区',
          address: '文三路 90 号',
          latitude: 0,
          longitude: 0,
        }),
      },
    );
    assert.equal(updatedWithoutAddressChange.status, 201, JSON.stringify(updatedWithoutAddressChange.body));
    assert.equal(updatedWithoutAddressChange.body.data.longitude, 120.111111);
    assert.equal(updatedWithoutAddressChange.body.data.latitude, 30.222222);
    assert.deepEqual(getMockLocationGeocodingCalls(), [
      { address: firstLookupAddress, city: '杭州市' },
      { address: municipalityLookupAddress, city: '天津市' },
    ]);

    const crossCompany = await json<{ success: false; error: { code: string; message: string } }>(
      runtime.url,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: headers(sessionB.token),
        body: JSON.stringify({
          jobId: created.body.data.jobId,
          title: '跨企业篡改',
          salaryMode: 'range',
          salaryRange: { min: 6500, max: 8500, months: 12 },
          headcount: 2,
          experienceRequirement: '1年以内',
          educationRequirement: '不限',
          description: '不应允许跨主体更新',
          province: '浙江省',
          city: '杭州市',
          district: '西湖区',
          address: '文三路 90 号',
        }),
      },
    );
    assert.equal(crossCompany.status, 403, JSON.stringify(crossCompany.body));
    assert.equal(crossCompany.body.error.code, 'AUTH_DATA_SCOPE_DENIED');
    assert.deepEqual(getMockLocationGeocodingCalls(), [
      { address: firstLookupAddress, city: '杭州市' },
      { address: municipalityLookupAddress, city: '天津市' },
    ]);

    const upstreamFailure = await json<{ success: false; error: { code: string; message: string } }>(
      runtime.url,
      '/api/v1/enterprise/jobs/drafts',
      {
        method: 'POST',
        headers: headers(sessionA.token),
        body: JSON.stringify({
          jobId: created.body.data.jobId,
          title: '地理编码职位-失败地址',
          salaryMode: 'range',
          salaryRange: { min: 6500, max: 8500, months: 12 },
          headcount: 2,
          experienceRequirement: '1年以内',
          educationRequirement: '不限',
          description: '上游失败应阻止伪成功',
          province: '浙江省',
          city: '杭州市',
          district: '西湖区',
          address: '上游失败路 500 号',
        }),
      },
    );
    assert.equal(upstreamFailure.status, 503, JSON.stringify(upstreamFailure.body));
    assert.equal(upstreamFailure.body.error.code, 'LOCATION_GEOCODING_UPSTREAM_UNAVAILABLE');
    assert.deepEqual(getMockLocationGeocodingCalls(), [
      { address: firstLookupAddress, city: '杭州市' },
      { address: municipalityLookupAddress, city: '天津市' },
      { address: failingLookupAddress, city: '杭州市' },
    ]);

    const persisted = await runtime.prisma.job.findUniqueOrThrow({
      where: { id: created.body.data.jobId },
      select: { title: true, jobCatalogLeafId: true, address: true, longitude: true, latitude: true, companyId: true, companyName: true },
    });
    assert.equal(persisted.companyId, companyA);
    assert.equal(persisted.companyName, '职位审核真实公司全称');
    assert.equal(persisted.title, 'Java');
    assert.equal(persisted.jobCatalogLeafId, 'JC-001-001-001');
    assert.equal(persisted.address, '文三路 90 号');
    assert.equal(persisted.longitude.toString(), '120.111111');
    assert.equal(persisted.latitude.toString(), '30.222222');

    const submitted = await json<{ success: true; data: { auditTaskId: string } }>(
      runtime.url,
      `/api/v1/enterprise/jobs/${created.body.data.jobId}/submit`,
      { method: 'POST', headers: headers(sessionA.token) },
    );
    assert.equal(submitted.status, 201, JSON.stringify(submitted.body));
    const audits = await json<{
      success: true;
      data: { items: Array<{ auditTaskId: string; companyId: string; companyName: string }> };
    }>(runtime.url, `/api/v1/admin/job-posting-audit-tasks?keyword=${encodeURIComponent('Java')}`, {
      headers: headers(admin.token),
    });
    assert.equal(audits.status, 200, JSON.stringify(audits.body));
    const audit = audits.body.data.items.find((item) => item.auditTaskId === submitted.body.data.auditTaskId);
    assert.equal(audit?.auditTaskId, submitted.body.data.auditTaskId);
    assert.equal(audit?.companyId, companyA);
    assert.equal(audit?.companyName, '职位审核真实公司全称');
  } finally {
    resetMockLocationGeocodingProviderState();
    await runtime.prisma.authSession.deleteMany({ where: { companyId: { in: [companyA, companyB] } } });
    const accounts = await runtime.prisma.authAccount.findMany({
      where: { companyId: { in: [companyA, companyB] } },
      select: { id: true },
    });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accounts.map((item) => item.id) } } });
    await runtime.prisma.jobOperationLog.deleteMany({ where: { job: { companyId: { in: [companyA, companyB] } } } });
    await runtime.prisma.jobAuditHistory.deleteMany({ where: { job: { companyId: { in: [companyA, companyB] } } } });
    await runtime.prisma.jobAuditTask.deleteMany({ where: { companyId: { in: [companyA, companyB] } } });
    await runtime.prisma.job.deleteMany({ where: { companyId: { in: [companyA, companyB] } } });
    await runtime.prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: [companyA, companyB] } } });
    await runtime.prisma.authAccount.deleteMany({ where: { companyId: { in: [companyA, companyB] } } });
    if (adminAccountId) {
      await runtime.prisma.authSession.deleteMany({ where: { accountId: adminAccountId } });
      await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: adminAccountId } });
      await runtime.prisma.authAccount.delete({ where: { id: adminAccountId } });
    }
    await runtime.app.close();
    delete process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER;
  }
}

void main().then(() => console.log('job location geocoding postgres http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
