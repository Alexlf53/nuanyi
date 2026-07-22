import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { CompanyAuthStatus } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type EnterpriseLoginResponse = { token: string; accountId: string; companyId: string };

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

function restoreEnvironmentVariable(name: string, value: string | undefined) {
  if (value === undefined) {
    delete process.env[name];
    return;
  }

  process.env[name] = value;
}

async function createEnterpriseLoginFixture(
  prisma: PrismaService,
  baseUrl: string,
  companyId: string,
  withJobView: boolean,
  accountIds: string[],
) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `enterprise-runtime-matrix-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });
  accountIds.push(account.id);

  if (withJobView) {
    const role = await prisma.rbacRole.findFirstOrThrow({
      where: { surface: 'enterprise', code: 'enterprise_admin' },
    });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  }

  const login = await request<EnterpriseLoginResponse>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  assert.ok(login.body.token, '企业密码登录必须返回真实 Bearer token');

  return { accountId: account.id, token: login.body.token };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  const previousApiBaseUrl = process.env.NEXT_PUBLIC_API_BASE_URL;
  const previousSessionMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const previousSeedMode = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const companyId = `enterprise-runtime-matrix-${randomUUID()}`;
  const accountIds: string[] = [];
  const runtime = await boot();
  try {
    process.env.NEXT_PUBLIC_API_BASE_URL = runtime.baseUrl;
    const jobs = await import('../../enterprise-web/src/features/enterprise-pages/jobs/job-management-adapter');
    const transport = await import('../../enterprise-web/src/features/enterprise-session/enterprise-api-transport');
    const { EnterpriseApiError } = await import('../../enterprise-web/src/features/enterprise-session/enterprise-api-error');

    const admin = await createEnterpriseLoginFixture(runtime.prisma, runtime.baseUrl, companyId, true, accountIds);
    const denied = await createEnterpriseLoginFixture(runtime.prisma, runtime.baseUrl, companyId, false, accountIds);

    const sessionContext = {
      token: admin.token,
      companyId,
      companyName: '运行态矩阵公司',
      companyAuthStatus: CompanyAuthStatus.Approved,
      accountId: admin.accountId,
    };
    const deniedSessionContext = { ...sessionContext, token: denied.token, accountId: denied.accountId };

    const firstDraft = await jobs.saveEnterpriseJobDraft({
      title: '运行矩阵客服甲',
      city: '杭州市',
      workAddress: '西湖区测试路 1 号',
      description: '真实企业端运行态职位夹具',
      salaryMode: 'negotiable',
    }, sessionContext);
    const secondDraft = await jobs.saveEnterpriseJobDraft({
      title: '运行矩阵客服乙',
      city: '杭州市',
      workAddress: '西湖区测试路 2 号',
      description: '真实企业端运行态职位夹具',
      salaryMode: 'negotiable',
    }, sessionContext);
    await jobs.submitEnterpriseJobForReview(firstDraft.jobId, sessionContext);

    const firstPage = await jobs.listEnterpriseJobs({ keyword: '运行矩阵客服', page: 1, pageSize: 1 }, sessionContext);
    assert.equal(firstPage.total, 2);
    assert.equal(firstPage.page, 1);
    assert.equal(firstPage.statusCounts.draft, 1);
    assert.equal(firstPage.statusCounts.pending_audit, 1);

    const secondPage = await jobs.listEnterpriseJobs({ keyword: '运行矩阵客服', page: 2, pageSize: 1 }, sessionContext);
    assert.equal(secondPage.page, 2);
    assert.equal(secondPage.items.length, 1);
    assert.notEqual(secondPage.items[0]?.jobId, firstPage.items[0]?.jobId);

    const pendingAudit = await jobs.listEnterpriseJobs({
      keyword: '运行矩阵客服',
      status: 'pending_audit',
      page: 1,
      pageSize: 20,
    }, sessionContext);
    assert.equal(pendingAudit.total, 1);
    assert.equal(pendingAudit.items[0]?.jobId, firstDraft.jobId);
    assert.deepEqual(pendingAudit.statusCounts, firstPage.statusCounts);

    const detail = await jobs.getEnterpriseJob(firstDraft.jobId, sessionContext);
    assert.equal(detail.jobId, firstDraft.jobId);
    assert.equal(detail.title, '运行矩阵客服甲');

    const written = await jobs.saveEnterpriseJobDraft({
      title: '运行矩阵客服丙',
      city: '杭州市',
      workAddress: '西湖区测试路 3 号',
      description: '真实企业端运行态职位写后读回夹具',
      salaryMode: 'negotiable',
    }, sessionContext);
    const readback = await jobs.listEnterpriseJobs({ keyword: '运行矩阵客服', page: 1, pageSize: 20 }, sessionContext);
    assert.equal(readback.total, 3);
    assert.equal(readback.statusCounts.draft, 2);
    assert.equal((await jobs.getEnterpriseJob(written.jobId, sessionContext)).title, '运行矩阵客服丙');

    await assert.rejects(
      transport.requestEnterpriseApiData('/enterprise/jobs?page=1&pageSize=1', {
        method: 'GET',
        fallbackMessage: '职位列表暂不可用',
        sessionContext: { ...sessionContext, token: 'invalid-token' },
      }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'login' && error.status === 401,
    );
    await assert.rejects(
      transport.requestEnterpriseApiData('/enterprise/jobs?page=1&pageSize=1', {
        method: 'GET',
        fallbackMessage: '职位列表暂不可用',
        sessionContext: deniedSessionContext,
      }),
      (error: unknown) => error instanceof EnterpriseApiError && error.kind === 'permission' && error.status === 403,
    );

    assert.ok(secondDraft.jobId, '第二页夹具必须由真实职位写接口创建');
  } finally {
    await runtime.prisma.jobAuditHistory.deleteMany({ where: { job: { companyId } } });
    await runtime.prisma.jobAuditTask.deleteMany({ where: { companyId } });
    await runtime.prisma.job.deleteMany({ where: { companyId } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await runtime.app.close();
    restoreEnvironmentVariable('NEXT_PUBLIC_API_BASE_URL', previousApiBaseUrl);
    restoreEnvironmentVariable('NUNYI_API_SESSION_SOURCE_MODE', previousSessionMode);
    restoreEnvironmentVariable('NUNYI_API_DISABLE_DEFAULT_DEV_SEED', previousSeedMode);
  }
}

void main().then(() => console.log('enterprise login/page runtime matrix passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
