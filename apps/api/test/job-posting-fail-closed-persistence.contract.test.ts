import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiError {
  success: false;
  error: { code: string; message: string };
}

async function createApp(input: { mode: 'auto' | 'memory'; databaseUrl?: string; incompleteDelegate?: boolean }): Promise<{ app: INestApplication; baseUrl: string }> {
  if (input.databaseUrl) process.env.DATABASE_URL = input.databaseUrl;
  else delete process.env.DATABASE_URL;
  process.env.NODE_ENV = input.mode === 'memory' || input.incompleteDelegate ? 'test' : 'development';
  process.env.NUNYI_API_PERSISTENCE_MODE = input.mode;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = input.databaseUrl ? 'real' : 'auto';
  if (input.incompleteDelegate) process.env.NUNYI_API_TEST_JOB_POSTING_PRISMA_DELEGATE = 'incomplete';
  else delete process.env.NUNYI_API_TEST_JOB_POSTING_PRISMA_DELEGATE;
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl() };
}

async function request(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as ApiError | { success: true; data: unknown } };
}

const payload = {
  title: '持久化合同职位',
  salaryMode: 'range',
  salaryRange: { min: 5000, max: 7000, months: 13 },
  headcount: 1,
  experienceRequirement: '不限',
  educationRequirement: '不限',
  tags: [],
  accessibilityTags: [],
  benefits: [],
  description: '验证职位 fail-closed 的 HTTP 合同。',
  province: '浙江省',
  city: '杭州市',
  district: '西湖区',
  address: '测试路 1 号',
  longitude: 120.1,
  latitude: 30.2,
};

async function main() {
  const databaseUrl = process.env.DATABASE_URL;
  const unavailable = await createApp({ mode: 'auto' });
  try {
    const read = await request(unavailable.baseUrl, '/api/v1/miniapp/jobs?page=1&pageSize=20');
    assert.equal(read.status, 503);
    assert.deepEqual(read.body, {
      success: false,
      error: { code: 'JOB_POSTING_PERSISTENCE_UNAVAILABLE', message: '职位持久化需要 DATABASE_URL' },
    });

  } finally {
    await unavailable.app.close();
  }

  assert.ok(databaseUrl?.trim(), 'DATABASE_URL is required for the isolated enterprise write contract');
  const incomplete = await createApp({ mode: 'auto', databaseUrl, incompleteDelegate: true });
  const prisma = incomplete.app.get(PrismaService);
  const fixture = await createEnterpriseFixture(prisma, incomplete.baseUrl);
  try {
    const write = await request(incomplete.baseUrl, '/api/v1/enterprise/jobs/drafts', {
      method: 'POST', headers: jsonBearer(fixture.token), body: JSON.stringify({ ...payload, jobCatalogLeafId: fixture.jobCatalogLeafId }),
    });
    assert.equal(write.status, 503, JSON.stringify(write.body));
    assert.deepEqual(write.body, {
      success: false,
      error: { code: 'JOB_POSTING_PERSISTENCE_UNAVAILABLE', message: '职位持久化 Prisma 委托不可用' },
    });
  } finally {
    await cleanupEnterpriseFixture(prisma, fixture);
    await incomplete.app.close();
  }

  const memory = await createApp({ mode: 'memory', databaseUrl });
  const memoryPrisma = memory.app.get(PrismaService);
  const memoryFixture = await createEnterpriseFixture(memoryPrisma, memory.baseUrl);
  try {
    const write = await request(memory.baseUrl, '/api/v1/enterprise/jobs/drafts', {
      method: 'POST', headers: jsonBearer(memoryFixture.token), body: JSON.stringify({ ...payload, jobCatalogLeafId: memoryFixture.jobCatalogLeafId }),
    });
    assert.equal(write.status, 201, JSON.stringify(write.body));
    const read = await request(memory.baseUrl, '/api/v1/enterprise/jobs?page=1&pageSize=20', { headers: bearer(memoryFixture.token) });
    assert.equal(read.status, 200, JSON.stringify(read.body));
  } finally {
    await cleanupEnterpriseFixture(memoryPrisma, memoryFixture);
    await memory.app.close();
    delete process.env.NUNYI_API_PERSISTENCE_MODE;
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_TEST_JOB_POSTING_PRISMA_DELEGATE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
    if (databaseUrl) process.env.DATABASE_URL = databaseUrl;
    else delete process.env.DATABASE_URL;
  }
}

async function createEnterpriseFixture(prisma: PrismaService, baseUrl: string) {
  const companyId = `job-fail-closed-${randomUUID()}`;
  const password = 'JobFailClosed2026';
  const hashed = createPasswordHash(password);
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise', accountKey: `job-fail-closed-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 1_000_000_000)).slice(-10)}`,
      passwordHash: hashed.passwordHash, passwordSalt: hashed.passwordSalt, status: 'active', companyId,
    },
  });
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: EnterpriseRoleCode.Admin, companyId: null } });
  const jobCatalogLeaf = await prisma.jobCatalogLeaf.findFirstOrThrow({ orderBy: [{ level1Order: 'asc' }, { level2Order: 'asc' }, { leafOrder: 'asc' }] });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `job-fail-closed-audit-${randomUUID()}`, auditType: 'company_onboarding', companyId,
      adminMobile: account.phone, companyName: '职位持久化合同企业', unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      legalPersonName: '合同负责人', companyNature: '民营企业', industry: '互联网/软件/信息技术', registeredAddress: '杭州市西湖区',
      accessibilityTags: [], recruitmentContactName: '合同联系人', recruitmentContactMobile: account.phone,
      authStatus: 'approved', status: 'approved', submittedAt: new Date(), reviewedAt: new Date(), latestUpdatedAt: new Date(), uniqueKey: `job-fail-closed-${randomUUID()}`,
    },
  });
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, companyId, token: login.body.token, jobCatalogLeafId: jobCatalogLeaf.id };
}

async function cleanupEnterpriseFixture(prisma: PrismaService, fixture: { accountId: string; companyId: string }) {
  await prisma.authSession.deleteMany({ where: { accountId: fixture.accountId } });
  await prisma.rbacAccountRole.deleteMany({ where: { accountId: fixture.accountId } });
  await prisma.authAccount.delete({ where: { id: fixture.accountId } });
  await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: fixture.companyId } });
}

function bearer(token: string) { return { authorization: `Bearer ${token}` }; }
function jsonBearer(token: string) { return { ...bearer(token), 'content-type': 'application/json' }; }

void main().then(() => console.log('job posting fail-closed HTTP contract passed'));
