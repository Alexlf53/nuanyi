import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import type {
  AdminAccountDto,
  AdminAccountNameUpdateResponseDto,
  AdminAccountRoleDto,
  AdminRoleDto,
  AdminRoleUpdateDto,
} from '@nuanyi/shared-kernel';
import {
  PLATFORM_ROLE_PERMISSION_PRESETS,
  PlatformPermissionCode,
  PlatformRoleCode,
} from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type ApiResponse<T> = { success: boolean; data?: T; error?: { code?: string; message?: string | string[] } };

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function boot(mode: 'header' | 'real') {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function createAdminAccount(prisma: PrismaService, input: {
  phone: string;
  name: string;
  roleId: PlatformRoleCode;
}): Promise<string> {
  const password = createPasswordHash('AdminUnifiedEdit2026');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `admin-unified-edit-${randomUUID()}`,
      phone: input.phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      mustChangePassword: true,
      displayName: input.name,
    },
  });
  await prisma.rbacAccountRole.create({
    data: {
      accountId: account.id,
      roleId: `platform:${input.roleId}`,
    },
  });
  return account.id;
}

async function ensurePresetPlatformRole(
  prisma: PrismaService,
  roleId: PlatformRoleCode,
  roleName: string,
  scopeLabel: string,
) {
  await prisma.rbacRole.upsert({
    where: { id: `platform:${roleId}` },
    create: {
      id: `platform:${roleId}`,
      surface: 'platform',
      code: roleId,
      name: roleName,
      memberCount: 0,
      scopeLabel,
      status: 'active',
      statusLabel: '启用',
    },
    update: {
      name: roleName,
      scopeLabel,
      status: 'active',
      statusLabel: '启用',
    },
  });
  await prisma.rbacRolePermission.deleteMany({ where: { roleId: `platform:${roleId}` } });
  await prisma.rbacRolePermission.createMany({
    data: PLATFORM_ROLE_PERMISSION_PRESETS[roleId].map((permissionCode) => ({
      roleId: `platform:${roleId}`,
      permissionCode,
    })),
  });
}

async function createPlatformRole(prisma: PrismaService, input: {
  roleId: string;
  roleName: string;
  scopeLabel: string;
  permissionCodes: PlatformPermissionCode[];
}) {
  await prisma.rbacRole.create({
    data: {
      id: `platform:${input.roleId}`,
      surface: 'platform',
      code: input.roleId,
      name: input.roleName,
      memberCount: 0,
      scopeLabel: input.scopeLabel,
      status: 'active',
      statusLabel: '启用',
    },
  });
  await prisma.rbacRolePermission.createMany({
    data: input.permissionCodes.map((permissionCode) => ({
      roleId: `platform:${input.roleId}`,
      permissionCode,
    })),
  });
}

function uniquePhone(prefix: '136' | '137' | '138' | '139') {
  return `${prefix}${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const writerToken = `admin-unified-edit-writer-${randomUUID()}`;
  const lowToken = `admin-unified-edit-low-${randomUUID()}`;
  const customRoleId = `admin_unified_edit_${Date.now()}`;
  const adminAccountIds: string[] = [];
  const createdRoleIds: string[] = [];

  const bootstrap = await boot('header');
  let writerAccountId = '';
  let lowAccountId = '';
  let targetAccountId = '';
  try {
    await ensurePresetPlatformRole(bootstrap.prisma, PlatformRoleCode.PlatformAdmin, '平台管理员', '全局管理');
    await ensurePresetPlatformRole(bootstrap.prisma, PlatformRoleCode.ServiceStaff, '运营客服', '本人线索');

    await createPlatformRole(bootstrap.prisma, {
      roleId: customRoleId,
      roleName: '平台统一编辑角色',
      scopeLabel: '线索与风控',
      permissionCodes: [
        PlatformPermissionCode.DashboardRead,
        PlatformPermissionCode.LeadAssign,
      ],
    });
    createdRoleIds.push(customRoleId);

    const targetPhone = uniquePhone('139');
    targetAccountId = await createAdminAccount(bootstrap.prisma, {
      phone: targetPhone,
      name: '待编辑平台账号',
      roleId: PlatformRoleCode.ServiceStaff,
    });
    adminAccountIds.push(targetAccountId);

    writerAccountId = await createAdminAccount(bootstrap.prisma, {
      phone: uniquePhone('137'),
      name: '平台正式管理员',
      roleId: PlatformRoleCode.PlatformAdmin,
    });
    lowAccountId = await createAdminAccount(bootstrap.prisma, {
      phone: uniquePhone('136'),
      name: '平台低权限账号',
      roleId: PlatformRoleCode.ServiceStaff,
    });
    adminAccountIds.push(writerAccountId, lowAccountId);

    await bootstrap.prisma.authSession.upsert({
      where: { token: writerToken },
      create: {
        token: writerToken,
        surface: 'admin',
        accountId: writerAccountId,
        roleCode: PlatformRoleCode.PlatformAdmin,
        mustChangePassword: true,
      },
      update: {
        accountId: writerAccountId,
        roleCode: PlatformRoleCode.PlatformAdmin,
        mustChangePassword: true,
      },
    });
    await bootstrap.prisma.authSession.upsert({
      where: { token: lowToken },
      create: {
        token: lowToken,
        surface: 'admin',
        accountId: lowAccountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
      update: {
        accountId: lowAccountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
    });
  } finally {
    await bootstrap.app.close();
  }

  const runtime = await boot('real');
  try {
    const unauthenticatedName = await request<ApiResponse<unknown>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/name`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ name: '匿名改名' }),
      },
    );
    assert.equal(unauthenticatedName.status, 401, JSON.stringify(unauthenticatedName.body));

    const forbiddenName = await request<ApiResponse<unknown>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/name`,
      {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${lowToken}`,
          'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
        },
        body: JSON.stringify({ name: '越权改名' }),
      },
    );
    assert.equal(forbiddenName.status, 403, JSON.stringify(forbiddenName.body));

    const invalidName = await request<ApiResponse<unknown>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/name`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({ name: '   ' }),
      },
    );
    assert.equal(invalidName.status, 400, JSON.stringify(invalidName.body));

    const renamed = await request<ApiResponse<AdminAccountNameUpdateResponseDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/name`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({ name: '已更新平台账号' }),
      },
    );
    assert.equal(renamed.status, 200, JSON.stringify(renamed.body));
    assert.deepEqual(renamed.body.data, { accountId: targetAccountId, name: '已更新平台账号' });

    const reboundRoles = await request<ApiResponse<AdminAccountDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({ roleIds: [customRoleId] }),
      },
    );
    assert.equal(reboundRoles.status, 200, JSON.stringify(reboundRoles.body));
    assert.equal(reboundRoles.body.data?.status, 'active');
    assert.equal(reboundRoles.body.data?.statusLabel, '启用');
    assert.deepEqual(reboundRoles.body.data?.roles.map((role) => role.roleId), [customRoleId]);

    await runtime.prisma.rbacRole.update({
      where: { id: `platform:${customRoleId}` },
      data: { status: 'disabled', statusLabel: '启用' },
    });

    const roleReadback = await request<ApiResponse<{ items: AdminAccountRoleDto[] }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/roles`,
      { headers: { authorization: `Bearer ${writerToken}` } },
    );
    assert.equal(roleReadback.status, 200, JSON.stringify(roleReadback.body));
    assert.deepEqual(roleReadback.body.data?.items, [
      {
        roleId: customRoleId,
        roleName: '平台统一编辑角色',
        roleStatus: 'disabled',
        statusLabel: '启用',
        protected: false,
      },
    ]);

    const disabledAccount = await request<ApiResponse<AdminAccountDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/status`,
      {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({ status: 'disabled' }),
      },
    );
    assert.equal(disabledAccount.status, 200, JSON.stringify(disabledAccount.body));
    assert.equal(disabledAccount.body.data?.accountId, targetAccountId);
    assert.equal(disabledAccount.body.data?.status, 'disabled');
    assert.equal(disabledAccount.body.data?.statusLabel, '停用');

    const listReadback = await request<ApiResponse<{ items: AdminAccountDto[] }>>(
      runtime.baseUrl,
      '/api/v1/admin/settings/accounts',
      { headers: { authorization: `Bearer ${writerToken}` } },
    );
    assert.equal(listReadback.status, 200, JSON.stringify(listReadback.body));
    const listedTarget = listReadback.body.data?.items.find((item) => item.accountId === targetAccountId);
    assert.ok(listedTarget);
    assert.equal(listedTarget.name, '已更新平台账号');
    assert.equal(listedTarget.status, 'disabled');
    assert.equal(listedTarget.statusLabel, '停用');
    assert.deepEqual(listedTarget.roles.map((role) => role.roleId), [customRoleId]);

    const invalidStatus = await request<ApiResponse<unknown>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${targetAccountId}/status`,
      {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({ status: 'paused' }),
      },
    );
    assert.equal(invalidStatus.status, 400, JSON.stringify(invalidStatus.body));

    const roleDetail = await request<ApiResponse<AdminRoleDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${customRoleId}`,
      { headers: { authorization: `Bearer ${writerToken}` } },
    );
    assert.equal(roleDetail.status, 200, JSON.stringify(roleDetail.body));
    assert.equal(roleDetail.body.data?.roleStatus, 'disabled');
    assert.equal(roleDetail.body.data?.statusLabel, '启用');
    assert.deepEqual(roleDetail.body.data?.menuPermissionCodes, [PlatformPermissionCode.DashboardRead]);
    assert.deepEqual(roleDetail.body.data?.buttonPermissionCodes, [PlatformPermissionCode.LeadAssign]);

    const updatedRole = await request<ApiResponse<AdminRoleDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${customRoleId}`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({
          roleName: '平台统一编辑角色-更新',
          scopeLabel: '审核与风控',
          permissionCodes: [
            PlatformPermissionCode.AuditRead,
            PlatformPermissionCode.AuditReview,
            PlatformPermissionCode.RiskWrite,
          ],
        } satisfies AdminRoleUpdateDto),
      },
    );
    assert.equal(updatedRole.status, 200, JSON.stringify(updatedRole.body));
    assert.equal(updatedRole.body.data?.roleName, '平台统一编辑角色-更新');
    assert.equal(updatedRole.body.data?.statusLabel, '启用');
    assert.deepEqual(updatedRole.body.data?.menuPermissionCodes, [PlatformPermissionCode.AuditRead]);
    assert.deepEqual(
      updatedRole.body.data?.buttonPermissionCodes,
      [PlatformPermissionCode.AuditReview, PlatformPermissionCode.RiskWrite],
    );

    const invalidRoleBody = await request<ApiResponse<unknown>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${customRoleId}`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({
          roleName: '平台统一编辑角色-更新',
          permissionCodes: [PlatformPermissionCode.AuditRead, PlatformPermissionCode.AuditRead],
        }),
      },
    );
    assert.equal(invalidRoleBody.status, 400, JSON.stringify(invalidRoleBody.body));

    const forbiddenRoleStatus = await request<ApiResponse<unknown>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${customRoleId}/status`,
      {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${lowToken}` },
        body: JSON.stringify({ roleStatus: 'active' }),
      },
    );
    assert.equal(forbiddenRoleStatus.status, 403, JSON.stringify(forbiddenRoleStatus.body));

    const enabledRole = await request<ApiResponse<AdminRoleDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${customRoleId}/status`,
      {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({ roleStatus: 'active' }),
      },
    );
    assert.equal(enabledRole.status, 200, JSON.stringify(enabledRole.body));
    assert.equal(enabledRole.body.data?.roleStatus, 'active');
    assert.equal(enabledRole.body.data?.statusLabel, '启用');

    const roleList = await request<ApiResponse<{ items: AdminRoleDto[] }>>(
      runtime.baseUrl,
      '/api/v1/admin/settings/roles',
      { headers: { authorization: `Bearer ${writerToken}` } },
    );
    assert.equal(roleList.status, 200, JSON.stringify(roleList.body));
    const listedRole = roleList.body.data?.items.find((item) => item.roleId === customRoleId);
    assert.ok(listedRole);
    assert.equal(listedRole.roleStatus, 'active');
    assert.equal(listedRole.statusLabel, '启用');
    assert.deepEqual(listedRole.menuPermissionCodes, [PlatformPermissionCode.AuditRead]);
    assert.deepEqual(
      listedRole.buttonPermissionCodes,
      [PlatformPermissionCode.AuditReview, PlatformPermissionCode.RiskWrite],
    );
  } finally {
    await runtime.prisma.auditLog.deleteMany({
      where: {
        targetObject: {
          in: [...adminAccountIds.map((accountId) => `账号:${accountId}`), ...createdRoleIds.map((roleId) => `角色:${roleId}`)],
        },
      },
    });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: adminAccountIds } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: adminAccountIds } } });
    if (createdRoleIds.length > 0) {
      await runtime.prisma.rbacRolePermission.deleteMany({ where: { roleId: { in: createdRoleIds.map((roleId) => `platform:${roleId}`) } } });
      await runtime.prisma.rbacRole.deleteMany({ where: { id: { in: createdRoleIds.map((roleId) => `platform:${roleId}`) } } });
    }
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: adminAccountIds } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('admin account and role unified edit PostgreSQL HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
