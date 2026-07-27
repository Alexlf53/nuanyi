import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { JobStatus, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type Response = { success: boolean; data: { items: Array<{ auditTaskId: string; status: string }>; pagination: { totalItems: number }; statusCounts: { total: number; pending_audit: number; approved: number; audit_rejected: number } } };

async function request(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as Response };
}

async function boot() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function createAdminToken(prisma: PrismaService, baseUrl: string, roleCode: 'platform_admin' | 'service_staff') {
  const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'platform', code: roleCode } });
  const account = await prisma.authAccount.create({ data: { surface: 'admin', accountKey: `job-audit-count-${roleCode}-${randomUUID()}`, phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active' } });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await fetch(`${baseUrl}/api/v1/admin/auth/login/password`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential: account.phone, password: '123456' }) });
  const body = await login.json() as { token: string; roles: PlatformRoleCode[] };
  assert.equal(login.status, 201, JSON.stringify(body));
  return { accountId: account.id, token: body.token };
}

async function createTask(jobs: JobPostingDomainService, fixture: string, suffix: string) {
  const companyId = `job-audit-count-company-${fixture}`;
  const accountId = `job-audit-count-enterprise-${fixture}`;
  const draft = await jobs.saveDraftRuntime({ companyId, companyName: `统计企业${fixture}`, accountId, companyAuthStatus: 'approved', title: `统计职位-${suffix}-${fixture}`, salaryMode: 'negotiable', salaryRange: null, salaryMin: null, salaryMax: null, salaryMonths: null, headcount: 1, experienceRequirement: '不限', educationRequirement: '不限', description: '职位审核统计合同。', province: '浙江省', city: '杭州市', address: '统计路 1 号', latitude: 30, longitude: 120 });
  return jobs.submitForAuditRuntime(draft.jobId, { companyId, accountId });
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const fixture = randomUUID();
  const runtime = await boot();
  const accountIds: string[] = [];
  const jobIds: string[] = [];
  const auditTaskIds: string[] = [];
  try {
    const admin = await createAdminToken(runtime.prisma, runtime.baseUrl, 'platform_admin');
    const denied = await createAdminToken(runtime.prisma, runtime.baseUrl, 'service_staff');
    accountIds.push(admin.accountId, denied.accountId);
    const jobs = runtime.app.get(JobPostingDomainService);
    const pending = await createTask(jobs, fixture, 'pending');
    const approved = await createTask(jobs, fixture, 'approved');
    const rejected = await createTask(jobs, fixture, 'rejected');
    const published = await createTask(jobs, fixture, 'published');
    for (const job of [pending, approved, rejected, published]) { jobIds.push(job.jobId); auditTaskIds.push(job.auditTaskId!); }
    await jobs.reviewRuntime({ auditTaskId: approved.auditTaskId!, result: 'approved', reviewerId: admin.accountId });
    await jobs.reviewRuntime({ auditTaskId: rejected.auditTaskId!, result: 'rejected', rejectReason: '统计驳回', reviewerId: admin.accountId });
    await jobs.reviewRuntime({ auditTaskId: published.auditTaskId!, result: 'approved', reviewerId: admin.accountId });
    await jobs.publishRuntime(published.jobId, { companyId: published.companyId, accountId: `job-audit-count-enterprise-${fixture}` });
    const headers = { authorization: `Bearer ${admin.token}` };
    assert.equal((await request(runtime.baseUrl, '/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20')).status, 401);
    assert.equal((await request(runtime.baseUrl, '/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20', { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);
    const first = await request(runtime.baseUrl, `/api/v1/admin/job-posting-audit-tasks?auditType=job_posting&keyword=${fixture}&page=1&pageSize=1`, { headers });
    assert.equal(first.status, 200, JSON.stringify(first.body));
    assert.deepEqual(first.body.data.statusCounts, { total: 4, pending_audit: 1, approved: 2, audit_rejected: 1 });
    assert.equal(first.body.data.pagination.totalItems, 4);
    for (const [status, expected] of [[JobStatus.PendingAudit, 1], [JobStatus.Approved, 2], [JobStatus.AuditRejected, 1]] as const) {
      const tab = await request(runtime.baseUrl, `/api/v1/admin/job-posting-audit-tasks?keyword=${fixture}&status=${status}&page=1&pageSize=20`, { headers });
      assert.equal(tab.status, 200, JSON.stringify(tab.body));
      assert.deepEqual(tab.body.data.statusCounts, first.body.data.statusCounts);
      assert.equal(tab.body.data.pagination.totalItems, expected);
      assert.equal(tab.body.data.items.every((item) => item.status === status), true);
    }
    const keyword = await request(runtime.baseUrl, `/api/v1/admin/job-posting-audit-tasks?keyword=${encodeURIComponent(`pending-${fixture}`)}&page=2&pageSize=1`, { headers });
    assert.equal(keyword.status, 200, JSON.stringify(keyword.body));
    assert.deepEqual(keyword.body.data.statusCounts, { total: 1, pending_audit: 1, approved: 0, audit_rejected: 0 });
    assert.equal(keyword.body.data.pagination.totalItems, 1);
    assert.equal(keyword.body.data.items.length, 0);
  } finally {
    await runtime.prisma.jobOperationLog.deleteMany({ where: { auditTaskId: { in: auditTaskIds } } });
    await runtime.prisma.jobAuditHistory.deleteMany({ where: { auditTaskId: { in: auditTaskIds } } });
    await runtime.prisma.jobAuditTask.deleteMany({ where: { id: { in: auditTaskIds } } });
    await runtime.prisma.job.deleteMany({ where: { id: { in: jobIds } } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await runtime.app.close();
  }
}

void main().then(() => console.log('admin job audit status counts PostgreSQL HTTP contract passed'));
