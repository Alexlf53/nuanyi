import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiError {
  success: false;
  error: { code: string; message: string };
}

interface EnterpriseSessionFixture {
  companyId: string;
  accountId: string;
  token: string;
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const fixtures: EnterpriseSessionFixture[] = [];

  try {
    const publicCatalog = await request<{ success: true; data: { items: unknown[] } }>(
      baseUrl,
      '/api/v1/enterprise/standard-job-catalog',
    );
    assert.equal(publicCatalog.status, 200, JSON.stringify(publicCatalog.body));
    assert.equal(publicCatalog.body.data.items.length > 0, true);

    const unsubmitted = await createEnterpriseSession(prisma, baseUrl, 'unsubmitted');
    fixtures.push(unsubmitted);
    const unsubmittedProfile = await request<{ success: true; data: null }>(baseUrl, '/api/v1/enterprise/company/profile', {
      headers: bearer(unsubmitted.token),
    });
    assert.equal(unsubmittedProfile.status, 200, JSON.stringify(unsubmittedProfile.body));
    await assertBusinessDenied(baseUrl, unsubmitted.token);
    const rejectedPdfUpload = await request(baseUrl, '/api/v1/enterprise/company/files/license/prepare', {
      method: 'POST',
      headers: jsonBearer(unsubmitted.token),
      body: JSON.stringify({ fileName: 'license.pdf', mimeType: 'application/pdf', fileSize: 1024 }),
    });
    assert.equal(rejectedPdfUpload.status, 500, JSON.stringify(rejectedPdfUpload.body));
    const uploadPreparation = await request<{ success: true }>(baseUrl, '/api/v1/enterprise/company/files/license/prepare', {
      method: 'POST',
      headers: jsonBearer(unsubmitted.token),
      body: JSON.stringify({ fileName: 'license.png', mimeType: 'image/png', fileSize: 4 * 1024 * 1024 }),
    });
    assert.equal(uploadPreparation.status, 201, JSON.stringify(uploadPreparation.body));

    const pending = await createEnterpriseSession(prisma, baseUrl, 'pending');
    fixtures.push(pending);
    await saveOnboardingStatus(prisma, pending.companyId, 'platform_pending');
    const pendingCurrent = await request<{ success: true; data: { authStatus: string } }>(baseUrl, '/api/v1/enterprise/company-onboarding', {
      headers: bearer(pending.token),
    });
    assert.equal(pendingCurrent.status, 200, JSON.stringify(pendingCurrent.body));
    assert.equal(pendingCurrent.body.data.authStatus, 'platform_pending');
    await assertBusinessDenied(baseUrl, pending.token);

    const rejected = await createEnterpriseSession(prisma, baseUrl, 'rejected');
    fixtures.push(rejected);
    await saveOnboardingStatus(prisma, rejected.companyId, 'rejected', '营业执照信息不完整');
    const rejectedCurrent = await request<{ success: true; data: { authStatus: string; rejectReason: string | null } }>(baseUrl, '/api/v1/enterprise/company-onboarding', {
      headers: bearer(rejected.token),
    });
    assert.equal(rejectedCurrent.status, 200, JSON.stringify(rejectedCurrent.body));
    assert.equal(rejectedCurrent.body.data.authStatus, 'rejected');
    assert.equal(rejectedCurrent.body.data.rejectReason, '营业执照信息不完整');
    await assertBusinessDenied(baseUrl, rejected.token);
    const license = await uploadCompanyLicense(baseUrl, rejected.token);
    const resubmitted = await request<{ success: true; data: { authStatus: string } }>(baseUrl, '/api/v1/enterprise/company-onboarding-submissions', {
      method: 'POST',
      headers: jsonBearer(rejected.token),
      body: JSON.stringify(companyOnboardingBody(license)),
    });
    assert.equal(resubmitted.status, 201, JSON.stringify(resubmitted.body));
    assert.equal(resubmitted.body.data.authStatus, 'platform_pending');
    await assertBusinessDenied(baseUrl, rejected.token);

    const approved = await createEnterpriseSession(prisma, baseUrl, 'approved');
    fixtures.push(approved);
    await saveOnboardingStatus(prisma, approved.companyId, 'approved');
    const businessAccess = await request<{ success: true }>(baseUrl, '/api/v1/enterprise/jobs?page=1&pageSize=10', {
      headers: bearer(approved.token),
    });
    assert.equal(businessAccess.status, 200, JSON.stringify(businessAccess.body));

    const unauthenticated = await request<ApiError>(baseUrl, '/api/v1/enterprise/jobs?page=1&pageSize=10');
    assert.equal(unauthenticated.status, 401);
    assert.equal(unauthenticated.body.error.code, 'AUTH_SESSION_INVALID');
  } finally {
    const companyIds = fixtures.map((fixture) => fixture.companyId);
    const accountIds = fixtures.map((fixture) => fixture.accountId);
    await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: companyIds } } });
    await prisma.file.deleteMany({ where: { ownerId: { in: companyIds } } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

async function createEnterpriseSession(
  prisma: PrismaService,
  baseUrl: string,
  label: string,
): Promise<EnterpriseSessionFixture> {
  const suffix = randomUUID();
  const companyId = `company-auth-gate-${label}-${suffix}`;
  const phone = `1${String(Date.now() + Math.floor(Math.random() * 1_000_000_000)).slice(-10)}`;
  const password = createPasswordHash('CompanyGate2026');
  const role = await prisma.rbacRole.findFirstOrThrow({
    where: { surface: 'enterprise', code: EnterpriseRoleCode.Admin, companyId: null },
  });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `company-auth-gate-${suffix}`,
      phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone, password: 'CompanyGate2026' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));

  return { companyId, accountId: account.id, token: login.body.token };
}

async function saveOnboardingStatus(
  prisma: PrismaService,
  companyId: string,
  status: 'platform_pending' | 'rejected' | 'approved',
  rejectReason: string | null = null,
): Promise<void> {
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `company-auth-gate-task-${randomUUID()}`,
      auditType: 'company_onboarding',
      companyId,
      adminMobile: '13800000000',
      companyName: `认证门禁企业-${companyId}`,
      companyShortName: null,
      unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      legalPersonName: '认证负责人',
      companyNature: '民营企业',
      companySize: null,
      industry: '互联网/软件/信息技术',
      registeredAddress: '杭州市西湖区',
      accessibilityTags: [],
      recruitmentContactName: '认证联系人',
      recruitmentContactMobile: '13800000000',
      companyBenefits: [],
      authStatus: status,
      status,
      rejectReason,
      submittedAt: now,
      reviewedAt: status === 'approved' ? now : null,
      latestUpdatedAt: now,
      uniqueKey: `company-auth-gate-${companyId}`,
      reviewerId: status === 'approved' ? 'admin-company-auth-gate' : null,
    },
  });
}

async function assertBusinessDenied(baseUrl: string, token: string): Promise<void> {
  const response = await request<ApiError>(baseUrl, '/api/v1/enterprise/jobs?page=1&pageSize=10', {
    headers: bearer(token),
  });
  assert.equal(response.status, 403, JSON.stringify(response.body));
  assert.deepEqual(response.body.error, {
    code: 'AUTH_COMPANY_CERTIFICATION_REQUIRED',
    message: '暂无权限，请联系管理员',
  });
}

function companyOnboardingBody(license: { fileId: string; fileName: string; fileUrl: string; mimeType?: string; fileSize?: number; uploadToken: string }) {
  return {
    companyName: '认证门禁重提企业',
    unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
    legalPersonName: '认证负责人',
    companyNature: '民营企业',
    companySize: '20-99人',
    industry: '互联网/软件/信息技术',
    registeredAddress: '杭州市西湖区',
    recruitmentContactName: '认证联系人',
    recruitmentContactMobile: '13800000000',
    businessLicenseFilePatch: { action: 'replace', file: { fileId: license.fileId, fileName: license.fileName, fileUrl: license.fileUrl, mimeType: license.mimeType, fileSize: license.fileSize }, uploadToken: license.uploadToken },
  };
}

async function uploadCompanyLicense(baseUrl: string, token: string) {
  const prepared = await request<{ success: true; data: { fileId: string; fileName: string; fileUrl: string; mimeType?: string; fileSize?: number; uploadUrl: string; uploadToken: string } }>(baseUrl, '/api/v1/enterprise/company/files/license/prepare', {
    method: 'POST', headers: jsonBearer(token), body: JSON.stringify({ fileName: 'license.png', mimeType: 'image/png', fileSize: 4 }),
  });
  assert.equal(prepared.status, 201, JSON.stringify(prepared.body));
  const uploaded = await fetch(`${baseUrl}${prepared.body.data.uploadUrl}`, {
    method: 'POST', headers: { 'content-type': 'image/png', 'x-upload-token': prepared.body.data.uploadToken }, body: Buffer.from([137, 80, 78, 71]),
  });
  assert.equal(uploaded.status, 201);
  return prepared.body.data;
}

function bearer(token: string) {
  return { authorization: `Bearer ${token}` };
}

function jsonBearer(token: string) {
  return { ...bearer(token), 'content-type': 'application/json' };
}

async function request<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

void main().then(() => console.log('enterprise company auth gate PostgreSQL HTTP contract passed'));
