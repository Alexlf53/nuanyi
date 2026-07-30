import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import type { EnterpriseAccountNameUpdateResponseDto } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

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

async function createApprovedCompany(prisma: PrismaService, companyId: string, companyName: string) {
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `account-name-onboarding-${randomUUID()}`,
      auditType: 'company_onboarding', companyId, adminMobile: '13800000000', companyName,
      unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      legalPersonName: '企业负责人', companyNature: '民营企业', industry: '互联网/软件/信息技术', registeredAddress: '杭州市西湖区',
      accessibilityTags: [], recruitmentContactName: '招聘联系人', recruitmentContactMobile: '13800000000',
      authStatus: 'approved', status: 'approved', submittedAt: now, reviewedAt: now, latestUpdatedAt: now,
      uniqueKey: `account-name-onboarding-${companyId}`,
    },
  });
}

async function loginEnterprise(prisma: PrismaService, baseUrl: string, companyId: string, roleCode?: string) {
  const password = createPasswordHash('AccountName2026');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise', accountKey: `account-name-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId,
    },
  });
  if (roleCode) {
    const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: roleCode, companyId: null } });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  }
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password: 'AccountName2026' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  assert.ok(login.body.token);
  return { accountId: account.id, token: login.body.token };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const companyA = `account-name-company-a-${randomUUID()}`;
  const companyB = `account-name-company-b-${randomUUID()}`;
  const accountIds: string[] = [];
  const runtime = await boot();
  try {
    await createApprovedCompany(runtime.prisma, companyA, '账号名称合同企业 A');
    await createApprovedCompany(runtime.prisma, companyB, '账号名称合同企业 B');
    const adminA = await loginEnterprise(runtime.prisma, runtime.baseUrl, companyA, 'enterprise_admin');
    const adminB = await loginEnterprise(runtime.prisma, runtime.baseUrl, companyB, 'enterprise_admin');
    const denied = await loginEnterprise(runtime.prisma, runtime.baseUrl, companyA);
    accountIds.push(adminA.accountId, adminB.accountId, denied.accountId);
    const headersA = { authorization: `Bearer ${adminA.token}`, 'content-type': 'application/json' };

    const created = await request<ApiResponse<{ id: string }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', {
      method: 'POST', headers: headersA,
      body: JSON.stringify({ name: '待更新名称', phone: `1${String(Date.now() + 5000).slice(-10)}`, roleCode: 'enterprise_admin' }),
    });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    assert.ok(created.body.data?.id);
    const memberId = created.body.data.id;
    accountIds.push(memberId);

    const unauthenticated = await request<ApiResponse<unknown>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${memberId}/name`, {
      method: 'PUT', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ name: '未认证更新' }),
    });
    assert.equal(unauthenticated.status, 401, JSON.stringify(unauthenticated.body));
    const deniedUpdate = await request<ApiResponse<unknown>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${memberId}/name`, {
      method: 'PUT', headers: { authorization: `Bearer ${denied.token}`, 'content-type': 'application/json' }, body: JSON.stringify({ name: '无权限更新' }),
    });
    assert.equal(deniedUpdate.status, 403, JSON.stringify(deniedUpdate.body));
    const crossCompany = await request<ApiResponse<unknown>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${adminB.accountId}/name`, {
      method: 'PUT', headers: headersA, body: JSON.stringify({ name: '跨企业更新' }),
    });
    assert.equal(crossCompany.status, 403, JSON.stringify(crossCompany.body));
    const crossCompanyReadback = await runtime.prisma.authAccount.findUniqueOrThrow({ where: { id: adminB.accountId }, select: { displayName: true } });
    assert.equal(crossCompanyReadback.displayName, null);
    const emptyName = await request<ApiResponse<unknown>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${memberId}/name`, {
      method: 'PUT', headers: headersA, body: JSON.stringify({ name: '   ' }),
    });
    assert.equal(emptyName.status, 400, JSON.stringify(emptyName.body));
    const unchanged = await runtime.prisma.authAccount.findUniqueOrThrow({ where: { id: memberId }, select: { displayName: true } });
    assert.equal(unchanged.displayName, '待更新名称');

    const firstUpdate = await request<ApiResponse<EnterpriseAccountNameUpdateResponseDto>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${memberId}/name`, {
      method: 'PUT', headers: headersA, body: JSON.stringify({ name: '首次更新名称' }),
    });
    assert.equal(firstUpdate.status, 200, JSON.stringify(firstUpdate.body));
    assert.deepEqual(firstUpdate.body.data, { accountId: memberId, name: '首次更新名称' });
    const rolesAfterUpdate = await request<ApiResponse<{ items: Array<{ roleId: string }> }>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${memberId}/roles`, { headers: headersA });
    assert.equal(rolesAfterUpdate.status, 200, JSON.stringify(rolesAfterUpdate.body));
    assert.deepEqual(rolesAfterUpdate.body.data?.items.map((role) => role.roleId), ['enterprise_admin']);
    const firstList = await request<ApiResponse<{ items: Array<{ accountId: string; name: string }> }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', { headers: headersA });
    assert.equal(firstList.status, 200, JSON.stringify(firstList.body));
    assert.equal(firstList.body.data?.items.find((account) => account.accountId === memberId)?.name, '首次更新名称');

    const secondUpdate = await request<ApiResponse<EnterpriseAccountNameUpdateResponseDto>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${memberId}/name`, {
      method: 'PUT', headers: headersA, body: JSON.stringify({ name: '再次更新名称' }),
    });
    assert.equal(secondUpdate.status, 200, JSON.stringify(secondUpdate.body));
    assert.deepEqual(secondUpdate.body.data, { accountId: memberId, name: '再次更新名称' });
    const secondList = await request<ApiResponse<{ items: Array<{ accountId: string; name: string }> }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', { headers: headersA });
    assert.equal(secondList.status, 200, JSON.stringify(secondList.body));
    assert.equal(secondList.body.data?.items.find((account) => account.accountId === memberId)?.name, '再次更新名称');
    assert.equal(
      await runtime.prisma.auditLog.count({ where: { targetObject: `账号:${memberId}`, actionLabel: '更新账号名称', result: '成功' } }),
      2,
    );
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

void main().then(() => console.log('enterprise account name update PostgreSQL HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
