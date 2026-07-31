import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import type { AdminAccountDto, AdminRoleDto } from '@nuanyi/shared-kernel';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type ApiSuccess<T> = {
  success: true;
  data: T;
};

type ApiError = {
  success?: false;
  error?: {
    code?: string;
    message?: string | string[];
  };
  message?: string | string[];
  statusCode?: number;
};

type AdminLoginResponse = {
  token: string;
  accountId: string;
  roles: string[];
  permissions: string[];
  mustChangePassword: boolean;
};

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function boot(mode: 'real') {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function createAdminAccount(prisma: PrismaService, input: {
  phone: string;
  name: string;
  roleCode: PlatformRoleCode;
  password: string;
}) {
  const passwordHash = createPasswordHash(input.password);
  const role = await prisma.rbacRole.findFirstOrThrow({
    where: { surface: 'platform', code: input.roleCode },
    select: { id: true },
  });
  return prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `admin-settings-actions-${randomUUID()}`,
      phone: input.phone,
      passwordHash: passwordHash.passwordHash,
      passwordSalt: passwordHash.passwordSalt,
      status: 'active',
      mustChangePassword: false,
      displayName: input.name,
      roleBindings: {
        create: [{ roleId: role.id }],
      },
    },
  });
}

function uniquePhone(prefix: '136' | '137' | '138' | '139') {
  return `${prefix}${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
}

function assertMessageContains(body: ApiError, expected: string) {
  assert.equal(JSON.stringify(body).includes(expected), true, JSON.stringify(body));
}

async function loginAdmin(baseUrl: string, phone: string, password: string) {
  const login = await request<AdminLoginResponse>(baseUrl, '/api/v1/admin/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ credential: phone, password }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return login.body.token;
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const previousSeed = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const writerPassword = 'AdminSettingsWriter2026';
  const lowPassword = 'AdminSettingsLow2026';
  const targetPassword = 'AdminSettingsTarget2026';
  const boundPassword = 'AdminSettingsBound2026';
  const roleIdActive = `admin_settings_active_${Date.now()}`;
  const roleIdBound = `admin_settings_bound_${Date.now()}`;
  const roleIdDisposable = `admin_settings_disposable_${Date.now()}`;

  const runtime = await boot('real');
  const prisma = runtime.prisma;

  const writer = await createAdminAccount(prisma, {
    phone: uniquePhone('137'),
    name: '平台删除写管理员',
    roleCode: PlatformRoleCode.PlatformAdmin,
    password: writerPassword,
  });
  const lowPrivilege = await createAdminAccount(prisma, {
    phone: uniquePhone('136'),
    name: '平台删除低权限',
    roleCode: PlatformRoleCode.ServiceStaff,
    password: lowPassword,
  });
  const target = await createAdminAccount(prisma, {
    phone: uniquePhone('138'),
    name: '待删除平台账号',
    roleCode: PlatformRoleCode.ServiceStaff,
    password: targetPassword,
  });

  try {
    const writerToken = await loginAdmin(runtime.baseUrl, writer.phone, writerPassword);
    const lowToken = await loginAdmin(runtime.baseUrl, lowPrivilege.phone, lowPassword);
    const targetToken = await loginAdmin(runtime.baseUrl, target.phone, targetPassword);

    const roleListBefore = await request<ApiSuccess<{ items: AdminRoleDto[] }>>(
      runtime.baseUrl,
      '/api/v1/admin/settings/roles',
      { headers: { authorization: `Bearer ${writerToken}` } },
    );
    assert.equal(roleListBefore.status, 200, JSON.stringify(roleListBefore.body));
    const systemPresetRole = roleListBefore.body.data.items.find((item) => item.roleId === PlatformRoleCode.PlatformAdmin);
    assert.ok(systemPresetRole);
    assert.equal(systemPresetRole.isSystemPreset, true);
    assert.equal(systemPresetRole.protected, true);

    const createActiveRole = await request<ApiSuccess<AdminRoleDto>>(
      runtime.baseUrl,
      '/api/v1/admin/settings/roles',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${writerToken}`,
        },
        body: JSON.stringify({
          roleId: roleIdActive,
          roleName: '启用中的自定义角色',
          permissionCodes: [PlatformPermissionCode.DashboardRead],
        }),
      },
    );
    assert.equal(createActiveRole.status, 201, JSON.stringify(createActiveRole.body));
    assert.equal(createActiveRole.body.data.isSystemPreset, false);

    const deleteActiveRole = await request<ApiError>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${roleIdActive}`,
      {
        method: 'DELETE',
        headers: { authorization: `Bearer ${writerToken}` },
      },
    );
    assert.equal(deleteActiveRole.status, 409, JSON.stringify(deleteActiveRole.body));
    assertMessageContains(deleteActiveRole.body, '启用角色不允许删除');

    const createBoundRole = await request<ApiSuccess<AdminRoleDto>>(
      runtime.baseUrl,
      '/api/v1/admin/settings/roles',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${writerToken}`,
        },
        body: JSON.stringify({
          roleId: roleIdBound,
          roleName: '已绑定停用角色',
          permissionCodes: [PlatformPermissionCode.AccountWrite],
        }),
      },
    );
    assert.equal(createBoundRole.status, 201, JSON.stringify(createBoundRole.body));

    const boundAccount = await createAdminAccount(prisma, {
      phone: uniquePhone('139'),
      name: '绑定停用角色账号',
      roleCode: PlatformRoleCode.ServiceStaff,
      password: boundPassword,
    });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: boundAccount.id } });
    await prisma.rbacAccountRole.create({
      data: {
        accountId: boundAccount.id,
        roleId: `platform:${roleIdBound}`,
      },
    });

    const disableBoundRole = await request<ApiSuccess<AdminRoleDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${roleIdBound}/status`,
      {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${writerToken}`,
        },
        body: JSON.stringify({ roleStatus: 'disabled' }),
      },
    );
    assert.equal(disableBoundRole.status, 200, JSON.stringify(disableBoundRole.body));
    assert.equal(disableBoundRole.body.data.roleStatus, 'disabled');

    const deleteBoundRole = await request<ApiError>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${roleIdBound}`,
      {
        method: 'DELETE',
        headers: { authorization: `Bearer ${writerToken}` },
      },
    );
    assert.equal(deleteBoundRole.status, 409, JSON.stringify(deleteBoundRole.body));
    assertMessageContains(deleteBoundRole.body, '已绑定账号的角色不允许删除');

    const createDisposableRole = await request<ApiSuccess<AdminRoleDto>>(
      runtime.baseUrl,
      '/api/v1/admin/settings/roles',
      {
        method: 'POST',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${writerToken}`,
        },
        body: JSON.stringify({
          roleId: roleIdDisposable,
          roleName: '可删除停用角色',
          permissionCodes: [PlatformPermissionCode.DashboardRead],
        }),
      },
    );
    assert.equal(createDisposableRole.status, 201, JSON.stringify(createDisposableRole.body));

    const disableDisposableRole = await request<ApiSuccess<AdminRoleDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${roleIdDisposable}/status`,
      {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${writerToken}`,
        },
        body: JSON.stringify({ roleStatus: 'disabled' }),
      },
    );
    assert.equal(disableDisposableRole.status, 200, JSON.stringify(disableDisposableRole.body));

    const deleteProtectedRole = await request<ApiError>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.PlatformAdmin}`,
      {
        method: 'DELETE',
        headers: { authorization: `Bearer ${writerToken}` },
      },
    );
    assert.equal(deleteProtectedRole.status, 409, JSON.stringify(deleteProtectedRole.body));
    assertMessageContains(deleteProtectedRole.body, '受保护角色不允许删除');

    const deleteDisposableRole = await request<ApiSuccess<{ deleted: true }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${roleIdDisposable}`,
      {
        method: 'DELETE',
        headers: { authorization: `Bearer ${writerToken}` },
      },
    );
    assert.equal(deleteDisposableRole.status, 200, JSON.stringify(deleteDisposableRole.body));
    assert.deepEqual(deleteDisposableRole.body.data, { deleted: true });

    const deleteAnonymous = await request<ApiError>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${target.id}`,
      { method: 'DELETE' },
    );
    assert.equal(deleteAnonymous.status, 401, JSON.stringify(deleteAnonymous.body));

    const deleteForbidden = await request<ApiError>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${target.id}`,
      {
        method: 'DELETE',
        headers: { authorization: `Bearer ${lowToken}` },
      },
    );
    assert.equal(deleteForbidden.status, 403, JSON.stringify(deleteForbidden.body));
    assert.equal(deleteForbidden.body.error?.code, 'AUTH_PERMISSION_DENIED');

    const deleteSelf = await request<ApiError>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${writer.id}`,
      {
        method: 'DELETE',
        headers: { authorization: `Bearer ${writerToken}` },
      },
    );
    assert.equal(deleteSelf.status, 409, JSON.stringify(deleteSelf.body));
    assertMessageContains(deleteSelf.body, '当前登录账号不允许删除');

    const deleteMissing = await request<ApiError>(
      runtime.baseUrl,
      '/api/v1/admin/settings/accounts/missing-admin-account',
      {
        method: 'DELETE',
        headers: { authorization: `Bearer ${writerToken}` },
      },
    );
    assert.equal(deleteMissing.status, 404, JSON.stringify(deleteMissing.body));
    assertMessageContains(deleteMissing.body, '账号不存在');

    const deleteTarget = await request<ApiSuccess<{ deleted: true }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${target.id}`,
      {
        method: 'DELETE',
        headers: { authorization: `Bearer ${writerToken}` },
      },
    );
    assert.equal(deleteTarget.status, 200, JSON.stringify(deleteTarget.body));
    assert.deepEqual(deleteTarget.body.data, { deleted: true });

    const accountList = await request<ApiSuccess<{ items: AdminAccountDto[] }>>(
      runtime.baseUrl,
      '/api/v1/admin/settings/accounts',
      { headers: { authorization: `Bearer ${writerToken}` } },
    );
    assert.equal(accountList.status, 200, JSON.stringify(accountList.body));
    assert.equal(accountList.body.data.items.some((item) => item.accountId === target.id), false);

    assert.equal(await prisma.authAccount.count({ where: { id: target.id } }), 0);
    assert.equal(await prisma.rbacAccountRole.count({ where: { accountId: target.id } }), 0);
    assert.equal(await prisma.authSession.count({ where: { accountId: target.id } }), 0);

    const deletedTargetSession = await request<ApiError>(
      runtime.baseUrl,
      '/api/v1/admin/auth/me',
      { headers: { authorization: `Bearer ${targetToken}` } },
    );
    assert.equal(deletedTargetSession.status, 401, JSON.stringify(deletedTargetSession.body));
  } finally {
    const accounts = await prisma.authAccount.findMany({
      where: {
        OR: [
          { accountKey: { startsWith: 'admin-settings-actions-' } },
          { id: target.id },
          { id: writer.id },
          { id: lowPrivilege.id },
        ],
      },
      select: { id: true },
    });
    const accountIds = accounts.map((item) => item.id);
    if (accountIds.length > 0) {
      await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
      await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
      await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    }
    await prisma.rbacRolePermission.deleteMany({
      where: { roleId: { in: [`platform:${roleIdActive}`, `platform:${roleIdBound}`, `platform:${roleIdDisposable}`] } },
    });
    await prisma.rbacRole.deleteMany({
      where: { id: { in: [`platform:${roleIdActive}`, `platform:${roleIdBound}`, `platform:${roleIdDisposable}`] } },
    });
    await runtime.app.close();
    if (previousMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
    if (previousSeed === undefined) delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
    else process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = previousSeed;
  }
}

void main().then(() => console.log('admin settings actions PostgreSQL HTTP contract passed'));
