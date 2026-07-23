import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiErrorBody {
  success?: false;
  error?: {
    code?: string | number;
    message?: string | string[];
  } | string;
  message?: string | string[];
  statusCode?: number;
}

interface AdminRoleDto {
  roleId: string;
  roleName: string;
  protected: boolean;
  roleStatus: 'active' | 'disabled';
  scopeLabel: string;
  permissionCodes: PlatformPermissionCode[];
}

type AdminTransactionClient = Parameters<Parameters<PrismaService['$transaction']>[0]>[0];

type TransactionCapablePrisma = PrismaService & {
  $transaction: (callback: (tx: AdminTransactionClient) => Promise<unknown>) => Promise<unknown>;
};

async function createApp(mode: 'header' | 'real'): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function createAdminAccount(
  prisma: PrismaService,
  phone: string,
  roleId: PlatformRoleCode,
  name: string,
): Promise<string> {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `admin-role-profile-${randomUUID()}`,
      phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      mustChangePassword: true,
      displayName: name,
    },
  });
  await prisma.rbacAccountRole.create({
    data: {
      accountId: account.id,
      roleId: `platform:${roleId}`,
    },
  });
  return account.id;
}

async function createRole(
  prisma: PrismaService,
  roleId: string,
  roleName: string,
  scopeLabel: string,
): Promise<void> {
  await prisma.rbacRole.create({
    data: {
      id: `platform:${roleId}`,
      surface: 'platform',
      code: roleId,
      name: roleName,
      memberCount: 0,
      scopeLabel,
      statusLabel: '启用',
    },
  });
  await prisma.rbacRolePermission.create({
    data: {
      roleId: `platform:${roleId}`,
      permissionCode: PlatformPermissionCode.DashboardRead,
    },
  });
}

async function detailRole(
  baseUrl: string,
  roleId: string,
  token?: string,
): Promise<{ status: number; body: ApiSuccess<AdminRoleDto> | ApiErrorBody }> {
  return requestJson<ApiSuccess<AdminRoleDto> | ApiErrorBody>(
    baseUrl,
    `/api/v1/admin/settings/roles/${encodeURIComponent(roleId)}`,
    token ? { headers: { authorization: `Bearer ${token}` } } : undefined,
  );
}

function assertMessageContains(body: ApiErrorBody, expected: string) {
  assert.equal(JSON.stringify(body).includes(expected), true);
}

async function main() {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required for admin role profile update contract');

  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const writerPhone = `137${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
  const lowPrivilegePhone = `138${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
  const writerToken = `admin-role-profile-writer-${randomUUID()}`;
  const lowPrivilegeToken = `admin-role-profile-low-${randomUUID()}`;
  const txRoleId = `platform_role_profile_tx_${Date.now()}`;
  let writerAccountId = '';
  let lowPrivilegeAccountId = '';
  const bootstrap = await createApp('header');

  try {
    writerAccountId = await createAdminAccount(
      bootstrap.prisma,
      writerPhone,
      PlatformRoleCode.PlatformAdmin,
      '角色资料写入账号',
    );
    lowPrivilegeAccountId = await createAdminAccount(
      bootstrap.prisma,
      lowPrivilegePhone,
      PlatformRoleCode.ServiceStaff,
      '角色资料低权限账号',
    );
    await createRole(bootstrap.prisma, txRoleId, '事务回滚角色', '初始范围');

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
      where: { token: lowPrivilegeToken },
      create: {
        token: lowPrivilegeToken,
        surface: 'admin',
        accountId: lowPrivilegeAccountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
      update: {
        accountId: lowPrivilegeAccountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
    });
  } finally {
    await bootstrap.app.close();
  }

  const runtime = await createApp('real');
  let originalServiceStaff: AdminRoleDto | null = null;
  let expectedPersistedServiceStaff: AdminRoleDto | null = null;
  try {
    const noToken = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({
          roleName: '运营客服',
          scopeLabel: '本人线索',
          permissionCodes: [PlatformPermissionCode.DashboardRead],
        }),
      },
    );
    assert.equal(noToken.status, 401, JSON.stringify(noToken.body));

    const denied = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${lowPrivilegeToken}`,
          'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
        },
        body: JSON.stringify({
          roleName: '运营客服',
          scopeLabel: '本人线索',
          permissionCodes: [PlatformPermissionCode.DashboardRead],
        }),
      },
    );
    assert.equal(denied.status, 403, JSON.stringify(denied.body));
    assert.equal(
      denied.body.error && typeof denied.body.error === 'object' ? denied.body.error.code : undefined,
      'AUTH_PERMISSION_DENIED',
    );

    const invalidName = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({
          roleName: '   ',
          scopeLabel: '范围说明',
          permissionCodes: [PlatformPermissionCode.DashboardRead],
        }),
      },
    );
    assert.equal(invalidName.status, 400, JSON.stringify(invalidName.body));
    assertMessageContains(invalidName.body, '角色名称不能为空');

    const invalidScope = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({
          roleName: '运营客服',
          scopeLabel: 1,
          permissionCodes: [PlatformPermissionCode.DashboardRead],
        }),
      },
    );
    assert.equal(invalidScope.status, 400, JSON.stringify(invalidScope.body));
    assert.equal(
      invalidScope.body.error && typeof invalidScope.body.error === 'object' ? invalidScope.body.error.code : undefined,
      'ADMIN_RBAC_INVALID_BODY',
    );

    const duplicatePermissionCodes = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({
          roleName: '运营客服',
          scopeLabel: '本人线索',
          permissionCodes: [PlatformPermissionCode.DashboardRead, PlatformPermissionCode.DashboardRead],
        }),
      },
    );
    assert.equal(duplicatePermissionCodes.status, 400, JSON.stringify(duplicatePermissionCodes.body));
    assertMessageContains(duplicatePermissionCodes.body, '权限码无效');

    const invalidPermissionCode = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({
          roleName: '运营客服',
          scopeLabel: '本人线索',
          permissionCodes: ['platform:permission:missing'],
        }),
      },
    );
    assert.equal(invalidPermissionCode.status, 400, JSON.stringify(invalidPermissionCode.body));
    assertMessageContains(invalidPermissionCode.body, '权限码无效');

    const serviceStaffBefore = await detailRole(runtime.baseUrl, PlatformRoleCode.ServiceStaff, writerToken);
    assert.equal(serviceStaffBefore.status, 200, JSON.stringify(serviceStaffBefore.body));
    assert.equal('data' in serviceStaffBefore.body, true);
    originalServiceStaff = (serviceStaffBefore.body as ApiSuccess<AdminRoleDto>).data;

    const updated = await requestJson<ApiSuccess<AdminRoleDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({
          roleName: '运营客服-已更新',
          scopeLabel: '线索与看板',
          permissionCodes: [
            PlatformPermissionCode.DashboardRead,
            PlatformPermissionCode.LeadRead,
          ],
        }),
      },
    );
    assert.equal(updated.status, 200, JSON.stringify(updated.body));
    assert.equal(updated.body.data.protected, true);
    assert.equal(updated.body.data.roleName, '运营客服-已更新');
    assert.equal(updated.body.data.scopeLabel, '线索与看板');
    assert.deepEqual(updated.body.data.permissionCodes, [
      PlatformPermissionCode.DashboardRead,
      PlatformPermissionCode.LeadRead,
    ]);

    const updatedDetail = await detailRole(runtime.baseUrl, PlatformRoleCode.ServiceStaff, writerToken);
    assert.equal(updatedDetail.status, 200, JSON.stringify(updatedDetail.body));
    assert.equal((updatedDetail.body as ApiSuccess<AdminRoleDto>).data.roleName, '运营客服-已更新');
    assert.equal((updatedDetail.body as ApiSuccess<AdminRoleDto>).data.scopeLabel, '线索与看板');
    assert.deepEqual((updatedDetail.body as ApiSuccess<AdminRoleDto>).data.permissionCodes, [
      PlatformPermissionCode.DashboardRead,
      PlatformPermissionCode.LeadRead,
    ]);
    expectedPersistedServiceStaff = (updatedDetail.body as ApiSuccess<AdminRoleDto>).data;

    const txRoleBefore = await detailRole(runtime.baseUrl, txRoleId, writerToken);
    assert.equal(txRoleBefore.status, 200, JSON.stringify(txRoleBefore.body));
    const txRoleBeforeData = (txRoleBefore.body as ApiSuccess<AdminRoleDto>).data;
    const acceptedAuditCountBefore = await runtime.prisma.auditLog.count({
      where: {
        module: '平台设置',
        targetObject: `角色:${txRoleId}`,
        actionLabel: '保存角色权限',
        result: '成功',
      },
    });

    const prisma = runtime.prisma as TransactionCapablePrisma;
    const originalTransaction = prisma.$transaction.bind(prisma);
    prisma.$transaction = async (callback) => originalTransaction(async (tx) => {
      const wrapped = Object.create(tx) as AdminTransactionClient;
      Object.assign(wrapped, tx);
      wrapped.rbacRolePermission = {
        ...tx.rbacRolePermission,
        async createMany() {
          throw new Error('forced admin role profile transaction failure');
        },
      };
      return callback(wrapped);
    });

    const txFailed = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${txRoleId}`,
      {
        method: 'PUT',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${writerToken}` },
        body: JSON.stringify({
          roleName: '事务失败后不应落库',
          scopeLabel: '事务失败范围',
          permissionCodes: [PlatformPermissionCode.DashboardRead, PlatformPermissionCode.LeadRead],
        }),
      },
    );
    prisma.$transaction = originalTransaction;

    assert.equal(txFailed.status, 500, JSON.stringify(txFailed.body));
    const rollbackCheck = await createApp('real');
    try {
      const txRoleAfter = await rollbackCheck.prisma.rbacRole.findUniqueOrThrow({
        where: { id: `platform:${txRoleId}` },
        include: { rolePermissions: { orderBy: { permissionCode: 'asc' } } },
      });
      assert.equal(txRoleAfter.name, txRoleBeforeData.roleName);
      assert.equal(txRoleAfter.scopeLabel ?? '', txRoleBeforeData.scopeLabel);
      assert.deepEqual(
        txRoleAfter.rolePermissions.map((item) => item.permissionCode),
        txRoleBeforeData.permissionCodes,
      );

      const acceptedAuditCountAfter = await rollbackCheck.prisma.auditLog.count({
        where: {
          module: '平台设置',
          targetObject: `角色:${txRoleId}`,
          actionLabel: '保存角色权限',
          result: '成功',
        },
      });
      assert.equal(acceptedAuditCountAfter, acceptedAuditCountBefore);
    } finally {
      await rollbackCheck.app.close();
    }
  } finally {
    await runtime.app.close();
  }

  const restarted = await createApp('real');
  try {
    const persisted = await detailRole(restarted.baseUrl, PlatformRoleCode.ServiceStaff, writerToken);
    assert.equal(persisted.status, 200, JSON.stringify(persisted.body));
    assert.deepEqual((persisted.body as ApiSuccess<AdminRoleDto>).data, expectedPersistedServiceStaff);
  } finally {
    if (originalServiceStaff) {
      await restarted.prisma.rbacRole.update({
        where: { id: `platform:${PlatformRoleCode.ServiceStaff}` },
        data: {
          name: originalServiceStaff.roleName,
          scopeLabel: originalServiceStaff.scopeLabel,
        },
      });
      await restarted.prisma.rbacRolePermission.deleteMany({
        where: { roleId: `platform:${PlatformRoleCode.ServiceStaff}` },
      });
      await restarted.prisma.rbacRolePermission.createMany({
        data: originalServiceStaff.permissionCodes.map((permissionCode) => ({
          roleId: `platform:${PlatformRoleCode.ServiceStaff}`,
          permissionCode,
        })),
      });
    }
    await restarted.prisma.authSession.deleteMany({
      where: {
        token: { in: [writerToken, lowPrivilegeToken] },
      },
    });
    await restarted.prisma.rbacRole.deleteMany({
      where: {
        surface: 'platform',
        code: txRoleId,
      },
    });
    await restarted.prisma.authAccount.deleteMany({
      where: {
        id: { in: [writerAccountId, lowPrivilegeAccountId].filter(Boolean) },
      },
    });
    await restarted.app.close();
    if (previousMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
  }
}

void main().then(() => {
  console.log('admin role profile update postgres contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
