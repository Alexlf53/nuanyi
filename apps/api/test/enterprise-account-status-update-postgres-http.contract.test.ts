import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';

type ApiResponse<T> = { success: boolean; data?: T; error?: { code: string; message: string } };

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

async function createAccount(prisma: PrismaService, baseUrl: string, companyId: string, roleCode?: string) {
  const password = createPasswordHash('AccountStatus2026');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise', accountKey: `account-status-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash, passwordSalt: password.passwordSalt,
      status: 'active', companyId, displayName: '状态合同账号',
    },
  });
  if (roleCode) {
    const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: roleCode, companyId: null } });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  }
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: account.phone, password: 'AccountStatus2026' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

async function createCompany(prisma: PrismaService, companyId: string) {
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `account-status-onboarding-${randomUUID()}`, auditType: 'company_onboarding', companyId,
      adminMobile: '13800000000', companyName: '账号状态合同企业', unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      legalPersonName: '企业负责人', companyNature: '民营企业', industry: '互联网/软件/信息技术', registeredAddress: '杭州市西湖区',
      accessibilityTags: [], recruitmentContactName: '招聘联系人', recruitmentContactMobile: '13800000000',
      authStatus: 'approved', status: 'approved', submittedAt: now, reviewedAt: now, latestUpdatedAt: now,
      uniqueKey: `account-status-onboarding-${companyId}`,
    },
  });
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const companyA = `account-status-company-a-${randomUUID()}`;
  const companyB = `account-status-company-b-${randomUUID()}`;
  const accountIds: string[] = [];
  const runtime = await boot();

  try {
    await createCompany(runtime.prisma, companyA);
    await createCompany(runtime.prisma, companyB);
    const adminA = await createAccount(runtime.prisma, runtime.baseUrl, companyA, 'enterprise_admin');
    const adminB = await createAccount(runtime.prisma, runtime.baseUrl, companyB, 'enterprise_admin');
    const denied = await createAccount(runtime.prisma, runtime.baseUrl, companyA);
    const member = await createAccount(runtime.prisma, runtime.baseUrl, companyA, 'enterprise_admin');
    accountIds.push(adminA.accountId, adminB.accountId, denied.accountId, member.accountId);
    const headersA = { authorization: `Bearer ${adminA.token}`, 'content-type': 'application/json' };
    const path = `/api/v1/enterprise/accounts/${member.accountId}/status`;

    const anonymous = await request<ApiResponse<unknown>>(runtime.baseUrl, path, {
      method: 'PATCH', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ status: 'disabled' }),
    });
    assert.equal(anonymous.status, 401, JSON.stringify(anonymous.body));

    const forbidden = await request<ApiResponse<unknown>>(runtime.baseUrl, path, {
      method: 'PATCH', headers: { authorization: `Bearer ${denied.token}`, 'content-type': 'application/json' }, body: JSON.stringify({ status: 'disabled' }),
    });
    assert.equal(forbidden.status, 403, JSON.stringify(forbidden.body));

    const crossCompany = await request<ApiResponse<unknown>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${adminB.accountId}/status`, {
      method: 'PATCH', headers: headersA, body: JSON.stringify({ status: 'disabled' }),
    });
    assert.equal(crossCompany.status, 403, JSON.stringify(crossCompany.body));
    assert.equal((await runtime.prisma.authAccount.findUniqueOrThrow({ where: { id: adminB.accountId }, select: { status: true } })).status, 'active');

    const invalid = await request<ApiResponse<unknown>>(runtime.baseUrl, path, {
      method: 'PATCH', headers: headersA, body: JSON.stringify({ status: 'paused' }),
    });
    assert.equal(invalid.status, 400, JSON.stringify(invalid.body));

    const disabled = await request<ApiResponse<{ accountId: string; status: string }>>(runtime.baseUrl, path, {
      method: 'PATCH', headers: headersA, body: JSON.stringify({ status: 'disabled' }),
    });
    assert.equal(disabled.status, 200, JSON.stringify(disabled.body));
    assert.deepEqual(disabled.body.data, { accountId: member.accountId, status: 'disabled' });
    assert.equal((await runtime.prisma.authAccount.findUniqueOrThrow({ where: { id: member.accountId }, select: { status: true } })).status, 'disabled');

    const list = await request<ApiResponse<{ items: Array<{ accountId: string; status: 'active' | 'disabled'; statusLabel: string }> }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', { headers: { authorization: `Bearer ${adminA.token}` } });
    assert.equal(list.status, 200, JSON.stringify(list.body));
    assert.equal(list.body.data?.items.find((item) => item.accountId === member.accountId)?.status, 'disabled');
    assert.equal(list.body.data?.items.find((item) => item.accountId === member.accountId)?.statusLabel, '停用');

    const enabled = await request<ApiResponse<{ accountId: string; status: string }>>(runtime.baseUrl, path, {
      method: 'PATCH', headers: headersA, body: JSON.stringify({ status: 'active' }),
    });
    assert.equal(enabled.status, 200, JSON.stringify(enabled.body));
    assert.deepEqual(enabled.body.data, { accountId: member.accountId, status: 'active' });
    assert.equal((await runtime.prisma.authAccount.findUniqueOrThrow({ where: { id: member.accountId }, select: { status: true } })).status, 'active');
    const enabledList = await request<ApiResponse<{ items: Array<{ accountId: string; status: 'active' | 'disabled' }> }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', { headers: { authorization: `Bearer ${adminA.token}` } });
    assert.equal(enabledList.body.data?.items.find((item) => item.accountId === member.accountId)?.status, 'active');
    assert.equal(await runtime.prisma.auditLog.count({ where: { targetObject: `账号:${member.accountId}`, actionLabel: '更新账号状态', result: '成功' } }), 2);
  } finally {
    await runtime.prisma.auditLog.deleteMany({ where: { targetObject: { in: accountIds.map((accountId) => `账号:${accountId}`) } } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await runtime.prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: [companyA, companyB] } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('enterprise account status update PostgreSQL HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
