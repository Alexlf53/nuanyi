import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type Pagination = { page: number; pageSize: number; totalItems: number; totalPages: number };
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

async function enterpriseToken(prisma: PrismaService, baseUrl: string, companyId: string, withAdminRole: boolean) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({ data: {
    surface: 'enterprise', accountKey: `enterprise-rbac-page-${randomUUID()}`,
    phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
    passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId,
  } });
  if (withAdminRole) {
    const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: 'enterprise_admin', companyId: null } });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  }
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const companyA = `enterprise-rbac-page-a-${randomUUID()}`;
  const companyB = `enterprise-rbac-page-b-${randomUUID()}`;
  const accountIds: string[] = [];
  const roleCodes: string[] = [];
  const runtime = await boot();
  try {
    const adminA = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyA, true);
    const adminB = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyB, true);
    const denied = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyA, false);
    accountIds.push(adminA.accountId, adminB.accountId, denied.accountId);
    const headersA = { authorization: `Bearer ${adminA.token}`, 'content-type': 'application/json' };
    const headersB = { authorization: `Bearer ${adminB.token}`, 'content-type': 'application/json' };

    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/accounts?page=1&pageSize=1')).status, 401);
    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/accounts?page=1&pageSize=1', { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);
    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/roles?page=1&pageSize=1')).status, 401);
    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/roles?page=1&pageSize=1', { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);

    for (let index = 1; index <= 3; index += 1) {
      const created = await request<ApiResponse<{ id: string }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', {
        method: 'POST', headers: headersA,
        body: JSON.stringify({ name: `分页账号 ${index}`, phone: `1${String(Date.now() + index + 4000).slice(-10)}`, roleId: 'enterprise_hr' }),
      });
      assert.equal(created.status, 201, JSON.stringify(created.body));
      assert.ok(created.body.data?.id);
      accountIds.push(created.body.data.id);
    }
    const companyBAccount = await request<ApiResponse<{ id: string }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', {
      method: 'POST', headers: headersB,
      body: JSON.stringify({ name: '分页账号 B', phone: `1${String(Date.now() + 8000).slice(-10)}`, roleId: 'enterprise_hr' }),
    });
    assert.equal(companyBAccount.status, 201, JSON.stringify(companyBAccount.body));
    accountIds.push(companyBAccount.body.data!.id);

    for (let index = 1; index <= 3; index += 1) {
      const roleId = `page_role_a_${randomUUID().replaceAll('-', '_')}`;
      roleCodes.push(roleId);
      const created = await request<ApiResponse<{ roleId: string }>>(runtime.baseUrl, '/api/v1/enterprise/roles', {
        method: 'POST', headers: headersA,
        body: JSON.stringify({ roleId, roleName: `分页角色 ${index}`, permissionCodes: [EnterprisePermissionCode.ApplicationView] }),
      });
      assert.equal(created.status, 201, JSON.stringify(created.body));
    }
    const roleIdB = `page_role_b_${randomUUID().replaceAll('-', '_')}`;
    roleCodes.push(roleIdB);
    const roleB = await request<ApiResponse<{ roleId: string }>>(runtime.baseUrl, '/api/v1/enterprise/roles', {
      method: 'POST', headers: headersB,
      body: JSON.stringify({ roleId: roleIdB, roleName: '分页角色 B', permissionCodes: [EnterprisePermissionCode.ApplicationView] }),
    });
    assert.equal(roleB.status, 201, JSON.stringify(roleB.body));

    const accountFirst = await request<ApiResponse<{ items: Array<{ name: string }>; pagination: Pagination }>>(runtime.baseUrl, '/api/v1/enterprise/accounts?keyword=%E5%88%86%E9%A1%B5%E8%B4%A6%E5%8F%B7&page=1&pageSize=2', { headers: headersA });
    assert.equal(accountFirst.status, 200, JSON.stringify(accountFirst.body));
    assert.deepEqual(accountFirst.body.data?.pagination, { page: 1, pageSize: 2, totalItems: 3, totalPages: 2 });
    assert.equal(accountFirst.body.data?.items.length, 2);
    const accountSecond = await request<ApiResponse<{ items: unknown[]; pagination: Pagination }>>(runtime.baseUrl, '/api/v1/enterprise/accounts?keyword=%E5%88%86%E9%A1%B5%E8%B4%A6%E5%8F%B7&page=2&pageSize=2', { headers: headersA });
    assert.equal(accountSecond.status, 200);
    assert.equal(accountSecond.body.data?.items.length, 1);
    const accountEmpty = await request<ApiResponse<{ items: unknown[]; pagination: Pagination }>>(runtime.baseUrl, '/api/v1/enterprise/accounts?keyword=&status=active&page=9&pageSize=2', { headers: headersA });
    assert.equal(accountEmpty.status, 200, JSON.stringify(accountEmpty.body));
    assert.equal(accountEmpty.body.data?.items.length, 0);
    assert.equal(accountEmpty.body.data?.pagination.page, 9);
    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/accounts?page=0', { headers: headersA })).status, 400);
    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/accounts?pageSize=101', { headers: headersA })).status, 400);
    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/accounts?status=archived', { headers: headersA })).status, 400);
    const isolatedAccounts = await request<ApiResponse<{ pagination: Pagination }>>(runtime.baseUrl, '/api/v1/enterprise/accounts?keyword=%E5%88%86%E9%A1%B5%E8%B4%A6%E5%8F%B7&page=1&pageSize=20', { headers: headersB });
    assert.equal(isolatedAccounts.status, 200);
    assert.equal(isolatedAccounts.body.data?.pagination.totalItems, 1);

    const roleFirst = await request<ApiResponse<{ items: Array<{ roleName: string }>; pagination: Pagination }>>(runtime.baseUrl, '/api/v1/enterprise/roles?keyword=%E5%88%86%E9%A1%B5%E8%A7%92%E8%89%B2&page=1&pageSize=2', { headers: headersA });
    assert.equal(roleFirst.status, 200, JSON.stringify(roleFirst.body));
    assert.deepEqual(roleFirst.body.data?.pagination, { page: 1, pageSize: 2, totalItems: 3, totalPages: 2 });
    assert.equal(roleFirst.body.data?.items.length, 2);
    const roleSecond = await request<ApiResponse<{ items: unknown[]; pagination: Pagination }>>(runtime.baseUrl, '/api/v1/enterprise/roles?keyword=%E5%88%86%E9%A1%B5%E8%A7%92%E8%89%B2&page=2&pageSize=2', { headers: headersA });
    assert.equal(roleSecond.status, 200);
    assert.equal(roleSecond.body.data?.items.length, 1);
    const emptyKeywordRoles = await request<ApiResponse<{ items: unknown[]; pagination: Pagination }>>(runtime.baseUrl, '/api/v1/enterprise/roles?keyword=&page=1&pageSize=2', { headers: headersA });
    assert.equal(emptyKeywordRoles.status, 200, JSON.stringify(emptyKeywordRoles.body));
    const roleEmpty = await request<ApiResponse<{ items: unknown[]; pagination: Pagination }>>(runtime.baseUrl, '/api/v1/enterprise/roles?keyword=%E5%88%86%E9%A1%B5%E8%A7%92%E8%89%B2&page=9&pageSize=2', { headers: headersA });
    assert.equal(roleEmpty.status, 200);
    assert.equal(roleEmpty.body.data?.items.length, 0);
    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/roles?page=0', { headers: headersA })).status, 400);
    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/roles?pageSize=101', { headers: headersA })).status, 400);
    const isolatedRoles = await request<ApiResponse<{ pagination: Pagination }>>(runtime.baseUrl, '/api/v1/enterprise/roles?keyword=%E5%88%86%E9%A1%B5%E8%A7%92%E8%89%B2&page=1&pageSize=20', { headers: headersB });
    assert.equal(isolatedRoles.status, 200);
    assert.equal(isolatedRoles.body.data?.pagination.totalItems, 1);
  } finally {
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await runtime.prisma.rbacRole.deleteMany({ where: { surface: 'enterprise', code: { in: roleCodes } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('enterprise RBAC pagination HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
