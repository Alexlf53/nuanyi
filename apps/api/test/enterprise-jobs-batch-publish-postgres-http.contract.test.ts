import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode, JobStatus } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiSuccess<T> { success: true; data: T }
interface ApiError { success: false; error: { code: string; message: string } }
interface BatchResponse {
  items: Array<{ jobId: string; success: boolean; error?: { code: string; message: string } }>;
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
  const suffix = randomUUID();
  const companyId = `batch-publish-company-${suffix}`;
  const otherCompanyId = `batch-publish-other-company-${suffix}`;
  const accountIds: string[] = [];
  const jobIds: string[] = [];

  try {
    const publisher = await createEnterpriseSession(prisma, baseUrl, companyId, true, '13');
    const denied = await createEnterpriseSession(prisma, baseUrl, companyId, false, '15');
    const otherPublisher = await createEnterpriseSession(prisma, baseUrl, otherCompanyId, true, '17');
    accountIds.push(publisher.accountId, denied.accountId, otherPublisher.accountId);
    await createApprovedCompany(prisma, companyId);
    await createApprovedCompany(prisma, otherCompanyId);

    const publishableJobId = await createJob(prisma, companyId, JobStatus.Approved, publisher.accountId, suffix);
    const draftJobId = await createJob(prisma, companyId, JobStatus.Draft, publisher.accountId, suffix);
    const crossCompanyJobId = await createJob(prisma, otherCompanyId, JobStatus.Approved, otherPublisher.accountId, suffix);
    jobIds.push(publishableJobId, draftJobId, crossCompanyJobId);

    const body = JSON.stringify({ jobIds: [publishableJobId, draftJobId, crossCompanyJobId] });
    const anonymous = await request<ApiError>(baseUrl, '/api/v1/enterprise/jobs/batch-publish', { method: 'POST', headers: jsonHeaders(), body });
    assert.equal(anonymous.status, 401, JSON.stringify(anonymous.body));
    const forbidden = await request<ApiError>(baseUrl, '/api/v1/enterprise/jobs/batch-publish', { method: 'POST', headers: jsonHeaders(denied.token), body });
    assert.equal(forbidden.status, 403, JSON.stringify(forbidden.body));

    const batch = await request<ApiSuccess<BatchResponse>>(baseUrl, '/api/v1/enterprise/jobs/batch-publish', { method: 'POST', headers: jsonHeaders(publisher.token), body });
    assert.equal(batch.status, 201, JSON.stringify(batch.body));
    assert.deepEqual(batch.body.data.items, [
      { jobId: publishableJobId, success: true },
      { jobId: draftJobId, success: false, error: { code: 'JOB_POSTING_INVALID_TRANSITION', message: '仅审核通过和已下架职位可上架' } },
      { jobId: crossCompanyJobId, success: false, error: { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' } },
    ]);

    const [published, draft, crossCompany] = await Promise.all([
      prisma.job.findUniqueOrThrow({ where: { id: publishableJobId } }),
      prisma.job.findUniqueOrThrow({ where: { id: draftJobId } }),
      prisma.job.findUniqueOrThrow({ where: { id: crossCompanyJobId } }),
    ]);
    assert.equal(published.status, JobStatus.Published);
    assert.ok(published.publishedAt);
    assert.equal(draft.status, JobStatus.Draft);
    assert.equal(crossCompany.status, JobStatus.Approved);
    const publishAudit = await prisma.jobAuditHistory.findFirstOrThrow({
      where: { jobId: publishableJobId, operation: '企业上架职位' },
    });
    assert.equal(publishAudit.operatorId, publisher.accountId);

    const readback = await request<ApiSuccess<{ jobId: string; status: string }>>(baseUrl, `/api/v1/enterprise/jobs/${publishableJobId}`, { headers: bearer(publisher.token) });
    assert.equal(readback.status, 200, JSON.stringify(readback.body));
    assert.equal(readback.body.data.status, JobStatus.Published);

    const duplicate = await request<ApiError>(baseUrl, '/api/v1/enterprise/jobs/batch-publish', {
      method: 'POST', headers: jsonHeaders(publisher.token), body: JSON.stringify({ jobIds: [draftJobId, draftJobId] }),
    });
    assert.equal(duplicate.status, 400, JSON.stringify(duplicate.body));
    assert.equal(await prisma.jobAuditHistory.count({ where: { jobId: draftJobId, operation: '企业上架职位' } }), 0);
    const empty = await request<ApiError>(baseUrl, '/api/v1/enterprise/jobs/batch-publish', {
      method: 'POST', headers: jsonHeaders(publisher.token), body: JSON.stringify({ jobIds: [] }),
    });
    assert.equal(empty.status, 400, JSON.stringify(empty.body));
  } finally {
    await prisma.jobOperationLog.deleteMany({ where: { jobId: { in: jobIds } } });
    await prisma.jobAuditHistory.deleteMany({ where: { jobId: { in: jobIds } } });
    await prisma.jobAuditTask.deleteMany({ where: { jobId: { in: jobIds } } });
    await prisma.job.deleteMany({ where: { id: { in: jobIds } } });
    await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: [companyId, otherCompanyId] } } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

async function createEnterpriseSession(prisma: PrismaService, baseUrl: string, companyId: string, canPublish: boolean, phonePrefix: string) {
  const password = createPasswordHash('BatchPublish2026');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `batch-publish-account-${randomUUID()}`,
      phone: `${phonePrefix}${String(Date.now() + Math.floor(Math.random() * 100_000_000)).slice(-9)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });
  if (canPublish) {
    const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: EnterpriseRoleCode.Admin, companyId: null } });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  }
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: jsonHeaders(), body: JSON.stringify({ phone: account.phone, password: 'BatchPublish2026' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

async function createApprovedCompany(prisma: PrismaService, companyId: string) {
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `batch-publish-onboarding-${companyId}`,
      auditType: 'company_onboarding', companyId, adminMobile: '13800000000', companyName: '批量上架合同企业',
      unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      legalPersonName: '企业负责人', companyNature: '民营企业', industry: '互联网/软件/信息技术', registeredAddress: '杭州市西湖区',
      accessibilityTags: [], recruitmentContactName: '招聘联系人', recruitmentContactMobile: '13800000000',
      authStatus: 'approved', status: 'approved', submittedAt: now, reviewedAt: now, latestUpdatedAt: now,
      uniqueKey: `batch-publish-onboarding-${companyId}`,
    },
  });
}

async function createJob(prisma: PrismaService, companyId: string, status: JobStatus, publisherAccountId: string, suffix: string) {
  const jobId = `batch-publish-job-${randomUUID()}`;
  const auditTaskId = `batch-publish-audit-${randomUUID()}`;
  const now = new Date();
  await prisma.job.create({
    data: {
      id: jobId, jobGroupId: `batch-publish-group-${randomUUID()}`, companyId, companyName: '批量上架合同企业', publisherAccountId,
      title: `批量上架职位-${suffix}`, salaryMode: 'range', salaryMin: 5000, salaryMax: 7000, salaryMonths: 12,
      headcount: 1, experienceRequirement: '不限', educationRequirement: '不限', tags: [], accessibilityTags: [], description: '职位描述',
      province: '浙江省', city: '杭州市', address: '西湖区', latitude: 30.274084, longitude: 120.15507,
      status, submittedAt: now, reviewedAt: status === JobStatus.Approved ? now : null, publishedAt: null, offlineAt: null,
      currentAuditTaskId: auditTaskId, latestUpdatedAt: now,
    },
  });
  await prisma.jobAuditTask.create({
    data: {
      id: auditTaskId, auditType: 'job_posting', jobId, jobGroupId: `batch-publish-audit-group-${jobId}`, companyId,
      companyName: '批量上架合同企业', title: `批量上架职位-${suffix}`, status, submittedAt: now,
      reviewedAt: status === JobStatus.Approved ? now : null, latestUpdatedAt: now,
    },
  });
  return jobId;
}

function bearer(token: string) { return { authorization: `Bearer ${token}` }; }
function jsonHeaders(token?: string) { return { 'content-type': 'application/json', ...(token ? bearer(token) : {}) }; }
async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

void main().then(() => console.log('enterprise jobs batch publish PostgreSQL HTTP contract passed'));
