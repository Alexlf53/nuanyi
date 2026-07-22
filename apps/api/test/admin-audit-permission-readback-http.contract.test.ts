import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface LoginResponse {
  token: string;
  roles: PlatformRoleCode[];
  permissions: PlatformPermissionCode[];
}

interface AuditListResponse {
  success: boolean;
  data: {
    items: Array<{
      auditTaskId: string;
      title: string;
      status: string;
    }>;
  };
  error?: {
    code: string;
    message: string;
  };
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

async function createAdminToken(
  prisma: PrismaService,
  baseUrl: string,
  roleCode: 'platform_admin' | 'service_staff',
) {
  const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'platform', code: roleCode } });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `admin-audit-readback-${roleCode}-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
    },
  });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await request<LoginResponse>(baseUrl, '/api/v1/admin/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ credential: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  if (roleCode === 'platform_admin') {
    assert.equal(login.body.roles.includes(PlatformRoleCode.PlatformAdmin), true);
    assert.equal(login.body.permissions.includes(PlatformPermissionCode.AuditRead), true);
  } else {
    assert.equal(login.body.permissions.includes(PlatformPermissionCode.AuditRead), false);
  }
  return { accountId: account.id, token: login.body.token };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const fixture = randomUUID();
  let first = await boot();
  let second: Awaited<ReturnType<typeof boot>> | undefined;
  const accountIds: string[] = [];
  const jobIds: string[] = [];
  const auditTaskIds: string[] = [];

  try {
    const admin = await createAdminToken(first.prisma, first.baseUrl, 'platform_admin');
    const denied = await createAdminToken(first.prisma, first.baseUrl, 'service_staff');
    accountIds.push(admin.accountId, denied.accountId);

    const jobs = first.app.get(JobPostingDomainService);
    const companyId = `admin-audit-company-${fixture}`;
    const accountId = `enterprise-account-${fixture}`;
    const draft = await jobs.saveDraftRuntime({
        companyId,
        companyName: `审核企业${fixture}`,
        accountId,
        companyAuthStatus: 'approved',
        title: `审核岗位${fixture}`,
        salaryMode: 'negotiable',
        salaryRange: null,
        salaryMin: null,
        salaryMax: null,
        salaryMonths: null,
        headcount: 1,
        experienceRequirement: '不限',
        educationRequirement: '不限',
        description: '用于 Bearer 读回合同的职位审核任务。',
        province: '浙江省',
        city: '杭州市',
        address: '审核合同路 1 号',
        latitude: 30,
        longitude: 120,
      });
    const pending = await jobs.submitForAuditRuntime(draft.jobId, { companyId, accountId });
    jobIds.push(pending.jobId);
    auditTaskIds.push(pending.auditTaskId!);

    assert.equal((await request<AuditListResponse>(first.baseUrl, '/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20')).status, 401);
    assert.equal(
      (
        await request<AuditListResponse>(first.baseUrl, '/api/v1/admin/job-posting-audit-tasks?page=1&pageSize=20', {
          headers: { authorization: `Bearer ${denied.token}` },
        })
      ).status,
      403,
    );

    const headers = { authorization: `Bearer ${admin.token}`, 'x-admin-session-account-id': 'forged-admin' };
    const allowed = await request<AuditListResponse>(
      first.baseUrl,
      `/api/v1/admin/job-posting-audit-tasks?keyword=${encodeURIComponent(fixture)}&page=1&pageSize=20`,
      { headers },
    );
    assert.equal(allowed.status, 200, JSON.stringify(allowed.body));
    assert.equal(allowed.body.data.items.some((item) => item.auditTaskId === pending.auditTaskId), true);

    await first.app.close();
    second = await boot();

    const reread = await request<AuditListResponse>(
      second.baseUrl,
      `/api/v1/admin/job-posting-audit-tasks?keyword=${encodeURIComponent(fixture)}&page=1&pageSize=20`,
      { headers },
    );
    assert.equal(reread.status, 200, JSON.stringify(reread.body));
    assert.equal(reread.body.data.items.some((item) => item.auditTaskId === pending.auditTaskId), true);
  } finally {
    const prisma = second?.prisma ?? first.prisma;
    await prisma.jobOperationLog.deleteMany({ where: { auditTaskId: { in: auditTaskIds } } });
    await prisma.jobAuditHistory.deleteMany({ where: { auditTaskId: { in: auditTaskIds } } });
    await prisma.jobAuditTask.deleteMany({ where: { id: { in: auditTaskIds } } });
    await prisma.job.deleteMany({ where: { id: { in: jobIds } } });
    await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await second?.app.close();
    await first.app.close().catch(() => undefined);
  }
}

void main().then(() => {
  console.log('admin audit permission readback http contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
