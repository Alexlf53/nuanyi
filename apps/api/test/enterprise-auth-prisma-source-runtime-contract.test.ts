import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { SESSION_ADAPTER } from '../src/modules/foundation/auth/session-adapter';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

async function createApp() {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  const app = await NestFactory.create(AppModule, { abortOnError: false, logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl() };
}

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function ensureResetAccount(prisma: PrismaService, input: { surface: 'admin' | 'miniapp'; phone: string; accountKey: string; userId?: string }) {
  const password = createPasswordHash('123456');
  await prisma.authAccount.upsert({
    where: { accountKey: input.accountKey },
    create: {
      surface: input.surface,
      accountKey: input.accountKey,
      phone: input.phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      userId: input.userId,
      mustChangePassword: false,
    },
    update: {
      phone: input.phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      userId: input.userId,
      mustChangePassword: false,
    },
  });
}

async function main() {
  const phone = `1${String(Date.now()).slice(-10)}`;
  const headers = { 'content-type': 'application/json', 'x-enterprise-session-company-id': 'company-auth-source-runtime', 'x-enterprise-session-account-id': 'enterprise-auth-source-admin' };
  let enterpriseToken = '';
  let enterpriseAccountId = '';
  const lowPrivilegePhone = `1${String(Date.now() + 4).slice(-10)}`;
  let runtime = await createApp();
  try {
    const prisma = runtime.app.get(PrismaService);
    await ensureResetAccount(prisma, { surface: 'admin', phone: '13912345678', accountKey: 'enterprise-auth-contract-admin' });
    await ensureResetAccount(prisma, { surface: 'miniapp', phone: '13712345678', accountKey: 'enterprise-auth-contract-miniapp', userId: 'enterprise-auth-contract-user' });
    const forbidden = await request<{ success: false; error: { code: string } }>(runtime.baseUrl, '/api/v1/enterprise/accounts', {
      method: 'POST',
      headers: { ...headers, 'x-enterprise-session-role-code': EnterpriseRoleCode.Hr },
      body: JSON.stringify({ name: '无权限员工', phone: `1${String(Date.now() + 1).slice(-10)}`, roleCode: EnterpriseRoleCode.Hr }),
    });
    assert.equal(forbidden.status, 403);
    assert.equal(forbidden.body.error.code, 'AUTH_PERMISSION_DENIED');

    const created = await request<{ data: { id: string } }>(runtime.baseUrl, '/api/v1/enterprise/accounts', { method: 'POST', headers, body: JSON.stringify({ name: '认证读回管理员', phone, roleId: EnterpriseRoleCode.Admin }) });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    enterpriseAccountId = created.body.data.id;
    const lowPrivilegeAccount = await request<{ data: { id: string } }>(runtime.baseUrl, '/api/v1/enterprise/accounts', { method: 'POST', headers, body: JSON.stringify({ name: '认证读回 HR', phone: lowPrivilegePhone, roleId: EnterpriseRoleCode.Hr }) });
    assert.equal(lowPrivilegeAccount.status, 201, JSON.stringify(lowPrivilegeAccount.body));

    const login = await request<{ token: string; mustChangePassword: boolean }>(runtime.baseUrl, '/api/v1/enterprise/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: '123456' }) });
    assert.equal(login.status, 201);
    assert.equal(login.body.mustChangePassword, true);
    enterpriseToken = login.body.token;

    const code = await request<{ code: string }>(runtime.baseUrl, '/api/v1/enterprise/auth/send-sms-code', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, scene: 'reset' }) });
    const reset = await fetch(`${runtime.baseUrl}/api/v1/enterprise/auth/reset-password`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, code: code.body.code, nextPassword: 'NewPass2026' }) });
    assert.equal(reset.status, 201);
    const afterReset = await request<{ mustChangePassword: boolean }>(runtime.baseUrl, '/api/v1/enterprise/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: 'NewPass2026' }) });
    assert.equal(afterReset.body.mustChangePassword, false);

    for (const [surface, resetPath, loginPath, credential, nextPassword] of [
      ['admin', '/api/v1/admin/auth', '/api/v1/admin/auth/login/password', '13912345678', 'AdminPass2026'],
      ['miniapp', '/api/v1/miniapp/auth', '/api/v1/miniapp/auth/login/password', '13712345678', 'MiniappPass2026'],
    ] as const) {
      const code = await request<{ code: string }>(runtime.baseUrl, `${resetPath}/send-sms-code`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: credential, scene: 'reset' }) });
      const reset = await fetch(`${runtime.baseUrl}${resetPath}/reset-password`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: credential, code: code.body.code, nextPassword }) });
      assert.equal(reset.status, 201, `${surface} reset password`);
      const login = await request<unknown>(runtime.baseUrl, loginPath, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(surface === 'admin' ? { credential, password: nextPassword } : { phone: credential, password: nextPassword }) });
      assert.equal(login.status, 201, `${surface} password login`);
    }
  } finally { await runtime.app.close(); }

  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  runtime = await createApp();
  try {
    const realSessionAdapter = runtime.app.get(SESSION_ADAPTER) as { resolveEnterprise(input: { authorization: string }): unknown };
    assert.throws(
      () => realSessionAdapter.resolveEnterprise({ authorization: `Bearer ${enterpriseToken}` }),
      (error: unknown) => JSON.stringify((error as { getResponse?: () => unknown }).getResponse?.()).includes('AUTH_ENTERPRISE_SESSION_ASYNC_REQUIRED'),
    );
    const missingToken = await fetch(`${runtime.baseUrl}/api/v1/enterprise/workbench/summary`, { headers: { 'x-enterprise-session-company-id': 'company-auth-source-runtime', 'x-enterprise-session-account-id': enterpriseAccountId } });
    assert.equal(missingToken.status, 401);
    const persistedSession = await fetch(`${runtime.baseUrl}/api/v1/enterprise/workbench/summary`, { headers: { authorization: `Bearer ${enterpriseToken}`, 'x-enterprise-session-company-id': 'company-auth-source-runtime', 'x-enterprise-session-account-id': enterpriseAccountId } });
    assert.equal(persistedSession.status, 200);

    const missingTokenAccountCreate = await fetch(`${runtime.baseUrl}/api/v1/enterprise/accounts`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ name: '缺少令牌员工', phone: `1${String(Date.now() + 2).slice(-10)}`, roleId: EnterpriseRoleCode.Hr }),
    });
    assert.equal(missingTokenAccountCreate.status, 401);
    const noTokenRoleSave = await request<{ success: false; error: { code: string } }>(runtime.baseUrl, '/api/v1/enterprise/roles/enterprise_admin', {
      method: 'PUT',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ permissionCodes: [] }),
    });
    assert.equal(noTokenRoleSave.status, 401, JSON.stringify(noTokenRoleSave.body));
    const roles = await request<{ data: { items: Array<{ roleId: string; permissionCodes: string[] }> } }>(
      runtime.baseUrl,
      '/api/v1/enterprise/roles',
      { headers: { authorization: `Bearer ${enterpriseToken}` } },
    );
    const adminRole = roles.body.data.items.find((role) => role.roleId === EnterpriseRoleCode.Admin);
    assert.ok(adminRole);
    const adminRoleSave = await request<{ data: { roleId: string } }>(runtime.baseUrl, '/api/v1/enterprise/roles/enterprise_admin', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${enterpriseToken}` },
      body: JSON.stringify({ permissionCodes: adminRole.permissionCodes }),
    });
    assert.equal(adminRoleSave.status, 200, JSON.stringify(adminRoleSave.body));
    assert.equal(adminRoleSave.body.data.roleId, EnterpriseRoleCode.Admin);
    const lowPrivilegeLogin = await request<{ token: string }>(runtime.baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: lowPrivilegePhone, password: '123456' }),
    });
    assert.equal(lowPrivilegeLogin.status, 201);
    const lowPrivilegeRoleSave = await request<{ success: false; error: { code: string } }>(runtime.baseUrl, '/api/v1/enterprise/roles/enterprise_admin', {
      method: 'PUT',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${lowPrivilegeLogin.body.token}` },
      body: JSON.stringify({ permissionCodes: adminRole.permissionCodes }),
    });
    assert.equal(lowPrivilegeRoleSave.status, 403, JSON.stringify(lowPrivilegeRoleSave.body));
    assert.equal(lowPrivilegeRoleSave.body.error.code, 'AUTH_PERMISSION_DENIED');
    const lowPrivilegeAccountCreate = await request<{ success: false; error: { code: string } }>(runtime.baseUrl, '/api/v1/enterprise/accounts', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${lowPrivilegeLogin.body.token}` },
      body: JSON.stringify({ name: '低权限越权员工', phone: `1${String(Date.now() + 5).slice(-10)}`, roleId: EnterpriseRoleCode.Hr }),
    });
    assert.equal(lowPrivilegeAccountCreate.status, 403, JSON.stringify(lowPrivilegeAccountCreate.body));
    assert.equal(lowPrivilegeAccountCreate.body.error.code, 'AUTH_PERMISSION_DENIED');
    const crossCompanyRequest = await request<{ success: false; error: { code: string } }>(runtime.baseUrl, '/api/v1/enterprise/accounts', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${enterpriseToken}`, 'x-enterprise-session-company-id': 'company-other' },
      body: JSON.stringify({ name: '跨企业越权员工', phone: `1${String(Date.now() + 7).slice(-10)}`, roleId: EnterpriseRoleCode.Hr }),
    });
    assert.equal(crossCompanyRequest.status, 401, JSON.stringify(crossCompanyRequest.body));
    const persistedTokenAccountCreate = await request<{ data: { id: string } }>(runtime.baseUrl, '/api/v1/enterprise/accounts', {
      method: 'POST',
      headers: { 'content-type': 'application/json', authorization: `Bearer ${enterpriseToken}` },
      body: JSON.stringify({ name: '持久令牌员工', phone: `1${String(Date.now() + 3).slice(-10)}`, roleId: EnterpriseRoleCode.Hr }),
    });
    assert.equal(persistedTokenAccountCreate.status, 201, JSON.stringify(persistedTokenAccountCreate.body));
    assert.ok(persistedTokenAccountCreate.body.data.id);

    const oldLogin = await fetch(`${runtime.baseUrl}/api/v1/enterprise/auth/login/password`, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: '123456' }) });
    assert.equal(oldLogin.status, 400);
    const login = await request<{ mustChangePassword: boolean }>(runtime.baseUrl, '/api/v1/enterprise/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: 'NewPass2026' }) });
    assert.equal(login.status, 201);
    assert.equal(login.body.mustChangePassword, false);
  } finally {
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => console.log('enterprise auth Prisma source runtime contract passed'));
