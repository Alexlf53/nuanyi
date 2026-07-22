import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type JobStatus = 'draft' | 'pending_audit' | 'audit_rejected' | 'approved' | 'published' | 'offline';
type JobListResponse = {
  success: boolean;
  data: {
    items: Array<{ jobId: string; title: string; status: JobStatus }>;
    pagination: { page: number; pageSize: number; totalItems: number; totalPages: number };
    statusCounts: Record<JobStatus, number>;
  };
};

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

async function enterpriseToken(
  prisma: PrismaService,
  baseUrl: string,
  companyId: string,
  roleCode?: 'enterprise_admin',
) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `enterprise-job-count-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });
  if (roleCode) {
    const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: roleCode } });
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

async function saveDraft(baseUrl: string, token: string, title: string) {
  const response = await request<{ success: true; data: { jobId: string } }>(baseUrl, '/api/v1/enterprise/jobs/drafts', {
    method: 'POST',
    headers: { authorization: `Bearer ${token}`, 'content-type': 'application/json' },
    body: JSON.stringify({
      title,
      salaryMode: 'negotiable',
      headcount: 1,
      experienceRequirement: '不限',
      educationRequirement: '不限',
      description: '企业职位状态统计 HTTP 合同夹具',
      province: '浙江省',
      city: '杭州市',
      address: '西湖区测试路 1 号',
      latitude: 30,
      longitude: 120,
    }),
  });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body.data.jobId;
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const companyA = `enterprise-job-count-a-${randomUUID()}`;
  const companyB = `enterprise-job-count-b-${randomUUID()}`;
  const accountIds: string[] = [];
  let runtime = await boot();
  try {
    const adminA = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyA, 'enterprise_admin');
    const adminB = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyB, 'enterprise_admin');
    const denied = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyA);
    accountIds.push(adminA.accountId, adminB.accountId, denied.accountId);
    const headersA = { authorization: `Bearer ${adminA.token}` };

    const customerOne = await saveDraft(runtime.baseUrl, adminA.token, '客服专员甲');
    const customerTwo = await saveDraft(runtime.baseUrl, adminA.token, '客服专员乙');
    const engineer = await saveDraft(runtime.baseUrl, adminA.token, '后端开发工程师');
    await saveDraft(runtime.baseUrl, adminB.token, '其他企业客服');
    const submit = await request<{ success: true }>(runtime.baseUrl, `/api/v1/enterprise/jobs/${customerOne}/submit`, { method: 'POST', headers: headersA });
    assert.equal(submit.status, 201, JSON.stringify(submit.body));

    assert.equal((await request<JobListResponse>(runtime.baseUrl, '/api/v1/enterprise/jobs?page=1&pageSize=2')).status, 401);
    assert.equal((await request<JobListResponse>(runtime.baseUrl, '/api/v1/enterprise/jobs?page=1&pageSize=2', { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);

    const first = await request<JobListResponse>(runtime.baseUrl, '/api/v1/enterprise/jobs?keyword=%E5%AE%A2%E6%9C%8D&page=1&pageSize=1', { headers: headersA });
    assert.equal(first.status, 200, JSON.stringify(first.body));
    assert.equal(first.body.data.pagination.totalItems, 2);
    assert.equal(first.body.data.pagination.totalPages, 2);
    assert.deepEqual(first.body.data.statusCounts, {
      draft: 1,
      pending_audit: 1,
      audit_rejected: 0,
      approved: 0,
      published: 0,
      offline: 0,
    });
    const second = await request<JobListResponse>(runtime.baseUrl, '/api/v1/enterprise/jobs?keyword=%E5%AE%A2%E6%9C%8D&page=2&pageSize=1', { headers: headersA });
    assert.equal(second.status, 200);
    assert.equal(second.body.data.items.length, 1);
    const tab = await request<JobListResponse>(runtime.baseUrl, '/api/v1/enterprise/jobs?keyword=%E5%AE%A2%E6%9C%8D&status=draft&page=1&pageSize=20', { headers: headersA });
    assert.equal(tab.status, 200);
    assert.equal(tab.body.data.items.length, 1);
    assert.deepEqual(tab.body.data.statusCounts, first.body.data.statusCounts);
    const isolated = await request<JobListResponse>(runtime.baseUrl, '/api/v1/enterprise/jobs?keyword=%E5%AE%A2%E6%9C%8D&page=1&pageSize=20', { headers: { authorization: `Bearer ${adminB.token}` } });
    assert.equal(isolated.status, 200);
    assert.equal(isolated.body.data.pagination.totalItems, 1);
    assert.equal(isolated.body.data.statusCounts.draft, 1);

    await saveDraft(runtime.baseUrl, adminA.token, '客服专员丙');
    const written = await request<JobListResponse>(runtime.baseUrl, '/api/v1/enterprise/jobs?keyword=%E5%AE%A2%E6%9C%8D&page=1&pageSize=20', { headers: headersA });
    assert.equal(written.status, 200);
    assert.equal(written.body.data.pagination.totalItems, 3);
    assert.deepEqual(written.body.data.statusCounts, { ...first.body.data.statusCounts, draft: 2 });
    assert.equal(engineer.length > 0 && customerTwo.length > 0, true);
  } finally {
    await runtime.prisma.jobAuditHistory.deleteMany({ where: { job: { companyId: { in: [companyA, companyB] } } } });
    await runtime.prisma.jobAuditTask.deleteMany({ where: { companyId: { in: [companyA, companyB] } } });
    await runtime.prisma.job.deleteMany({ where: { companyId: { in: [companyA, companyB] } } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await runtime.app.close();
  }
}

void main().then(() => console.log('enterprise job status counts HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
