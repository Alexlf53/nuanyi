import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type ApiResponse<T> = { success: boolean; data?: T; error?: { code: string; message: string } };
type RoleDto = { roleId: string; permissionCodes: EnterprisePermissionCode[]; isSystemPreset: boolean };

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

async function loginEnterprise(prisma: PrismaService, baseUrl: string, companyId: string, withAdminRole: boolean) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `tenant-role-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });
  if (withAdminRole) {
    const preset = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: 'enterprise_admin', companyId: null } });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: preset.id } });
  }
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, phone: account.phone, token: login.body.token };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const companyA = `tenant-role-a-${randomUUID()}`;
  const companyB = `tenant-role-b-${randomUUID()}`;
  const roleId = `tenant_custom_${randomUUID().replaceAll('-', '_')}`;
  const foreignRoleId = `tenant_foreign_${randomUUID().replaceAll('-', '_')}`;
  const accountIds: string[] = [];
  let runtime = await boot();
  try {
    const adminA = await loginEnterprise(runtime.prisma, runtime.baseUrl, companyA, true);
    const adminB = await loginEnterprise(runtime.prisma, runtime.baseUrl, companyB, true);
    const denied = await loginEnterprise(runtime.prisma, runtime.baseUrl, companyA, false);
    accountIds.push(adminA.accountId, adminB.accountId, denied.accountId);
    const headersA = { authorization: `Bearer ${adminA.token}`, 'content-type': 'application/json' };
    const headersB = { authorization: `Bearer ${adminB.token}`, 'content-type': 'application/json' };

    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/roles')).status, 401);
    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/roles', { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);

    const created = await request<ApiResponse<RoleDto>>(runtime.baseUrl, '/api/v1/enterprise/roles', {
      method: 'POST', headers: headersA,
      body: JSON.stringify({ roleId, roleName: '企业 A 自定义角色', permissionCodes: [EnterprisePermissionCode.ApplicationView] }),
    });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    assert.equal(created.body.data?.isSystemPreset, false);

    const listedA = await request<ApiResponse<{ items: RoleDto[] }>>(runtime.baseUrl, '/api/v1/enterprise/roles', { headers: headersA });
    assert.equal(listedA.status, 200, JSON.stringify(listedA.body));
    assert.equal(listedA.body.data?.items.some((role) => role.roleId === roleId), true);
    assert.equal(listedA.body.data?.items.some((role) => role.roleId === 'enterprise_admin' && role.isSystemPreset), true);
    const listedB = await request<ApiResponse<{ items: RoleDto[] }>>(runtime.baseUrl, '/api/v1/enterprise/roles', { headers: headersB });
    assert.equal(listedB.status, 200, JSON.stringify(listedB.body));
    assert.equal(listedB.body.data?.items.some((role) => role.roleId === roleId), false);

    const foreignRole = await request<ApiResponse<RoleDto>>(runtime.baseUrl, '/api/v1/enterprise/roles', {
      method: 'POST', headers: headersB,
      body: JSON.stringify({ roleId: foreignRoleId, roleName: '企业 B 异常绑定角色', permissionCodes: [EnterprisePermissionCode.RbacManage] }),
    });
    assert.equal(foreignRole.status, 201, JSON.stringify(foreignRole.body));
    const foreignRoleRow = await runtime.prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: foreignRoleId, companyId: companyB } });
    await runtime.prisma.rbacAccountRole.create({ data: { accountId: denied.accountId, roleId: foreignRoleRow.id } });
    const accountsAfterCorruption = await request<ApiResponse<{ items: Array<{ accountId: string; roles: Array<{ roleId: string }> }> }>>(
      runtime.baseUrl,
      '/api/v1/enterprise/accounts',
      { headers: headersA },
    );
    assert.equal(accountsAfterCorruption.status, 200, JSON.stringify(accountsAfterCorruption.body));
    assert.equal(accountsAfterCorruption.body.data?.items.find((item) => item.accountId === denied.accountId)?.roles.some((role) => role.roleId === foreignRoleId), false);
    const accountRolesAfterCorruption = await request<ApiResponse<{ items: Array<{ roleId: string }> }>>(
      runtime.baseUrl,
      `/api/v1/enterprise/accounts/${denied.accountId}/roles`,
      { headers: headersA },
    );
    assert.equal(accountRolesAfterCorruption.status, 200, JSON.stringify(accountRolesAfterCorruption.body));
    assert.equal(accountRolesAfterCorruption.body.data?.items.some((role) => role.roleId === foreignRoleId), false);
    const deniedRelogin = await request<{ token: string }>(runtime.baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: denied.phone, password: '123456' }),
    });
    assert.equal(deniedRelogin.status, 201, JSON.stringify(deniedRelogin.body));
    assert.equal((await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/roles', { headers: { authorization: `Bearer ${deniedRelogin.body.token}` } })).status, 403);

    const crossUpdate = await request<ApiResponse<unknown>>(runtime.baseUrl, `/api/v1/enterprise/roles/${roleId}`, {
      method: 'PUT', headers: headersB, body: JSON.stringify({ permissionCodes: [EnterprisePermissionCode.ApplicationView] }),
    });
    assert.equal(crossUpdate.status, 403, JSON.stringify(crossUpdate.body));
    assert.equal(typeof crossUpdate.body.error?.code, 'string');
    const presetDelete = await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/roles/enterprise_admin', { method: 'DELETE', headers: headersA });
    assert.equal(presetDelete.status, 409, JSON.stringify(presetDelete.body));

    const createdAccount = await request<ApiResponse<{ id: string }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', {
      method: 'POST', headers: headersA,
      body: JSON.stringify({ name: '企业 A 自定义角色成员', phone: `1${String(Date.now() + 4000).slice(-10)}`, roleId: 'enterprise_hr' }),
    });
    assert.equal(createdAccount.status, 201, JSON.stringify(createdAccount.body));
    const memberId = createdAccount.body.data?.id;
    assert.ok(memberId);
    accountIds.push(memberId);
    const bound = await request<ApiResponse<unknown>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${memberId}/roles`, {
      method: 'PUT', headers: headersA, body: JSON.stringify({ roleIds: [roleId, 'enterprise_hr'] }),
    });
    assert.equal(bound.status, 200, JSON.stringify(bound.body));
    const crossBind = await request<ApiResponse<unknown>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${adminB.accountId}/roles`, {
      method: 'PUT', headers: headersA, body: JSON.stringify({ roleIds: [roleId] }),
    });
    assert.equal(crossBind.status, 403, JSON.stringify(crossBind.body));
    const crossRoleBind = await request<ApiResponse<unknown>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${adminB.accountId}/roles`, {
      method: 'PUT', headers: headersB, body: JSON.stringify({ roleIds: [roleId] }),
    });
    assert.equal(crossRoleBind.status, 403, JSON.stringify(crossRoleBind.body));

    await runtime.app.close();
    runtime = await boot();
    const afterRestart = await request<ApiResponse<{ items: RoleDto[] }>>(runtime.baseUrl, '/api/v1/enterprise/roles', { headers: headersA });
    assert.equal(afterRestart.status, 200, JSON.stringify(afterRestart.body));
    assert.equal(afterRestart.body.data?.items.some((role) => role.roleId === roleId), true);
    const memberRoles = await runtime.prisma.authAccount.findUniqueOrThrow({ where: { id: memberId }, include: { roleBindings: { include: { role: { include: { rolePermissions: true } } } } } });
    assert.equal(memberRoles.roleBindings.some((binding) => binding.role.code === roleId && binding.role.companyId === companyA), true);
  } finally {
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await runtime.prisma.rbacRole.deleteMany({ where: { surface: 'enterprise', code: { in: [roleId, foreignRoleId] } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('enterprise RBAC tenant role ownership HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
