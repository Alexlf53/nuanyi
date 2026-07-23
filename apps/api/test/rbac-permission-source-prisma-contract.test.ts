import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface AdminRoleDto {
  roleId: string;
  roleName: string;
  scopeLabel: string;
  permissionCodes: string[];
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

export async function runRbacPermissionSourcePrismaContract() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required for RBAC permission source Prisma contract');
  process.env.NUNYI_API_PERSISTENCE_MODE = 'prisma';

  const first = await createApp();
  let originalPermissionCodes: string[] = [];
  let originalRoleName = '';
  let originalScopeLabel = '';

  try {
    const list = await requestJson<ApiSuccess<{ items: AdminRoleDto[] }>>(
      first.baseUrl,
      '/api/v1/admin/settings/roles',
    );
    assert.equal(list.status, 200);
    assert.equal(list.body.data.items.some((role) => role.roleId === PlatformRoleCode.PlatformAdmin), true);
    const originalRole = list.body.data.items.find((role) => role.roleId === PlatformRoleCode.ServiceStaff);
    originalPermissionCodes = originalRole?.permissionCodes ?? [];
    originalRoleName = originalRole?.roleName ?? '';
    originalScopeLabel = originalRole?.scopeLabel ?? '';

    const saved = await requestJson<ApiSuccess<AdminRoleDto>>(
      first.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          'x-admin-session-account-id': 'admin-rbac-prisma-1',
        },
        body: JSON.stringify({
          roleName: '运营客服-持久化更新',
          scopeLabel: 'Prisma 读回范围',
          permissionCodes: [PlatformPermissionCode.DashboardRead],
        }),
      },
    );
    assert.equal(saved.status, 200);
    assert.equal(saved.body.data.roleName, '运营客服-持久化更新');
    assert.equal(saved.body.data.scopeLabel, 'Prisma 读回范围');
    assert.deepEqual(saved.body.data.permissionCodes, [PlatformPermissionCode.DashboardRead]);

    const roleRow = await first.prisma.rbacRole.findUniqueOrThrow({
      where: { id: `platform:${PlatformRoleCode.ServiceStaff}` },
      select: { name: true, scopeLabel: true },
    });
    assert.equal(roleRow.name, '运营客服-持久化更新');
    assert.equal(roleRow.scopeLabel, 'Prisma 读回范围');

    const rows = await first.prisma.$queryRawUnsafe<Array<{ permissionCode: string }>>(
      'select "permissionCode" from rbac_role_permissions where "roleId" = $1 order by "permissionCode"',
      `platform:${PlatformRoleCode.ServiceStaff}`,
    );
    assert.deepEqual(rows.map((row) => row.permissionCode), [PlatformPermissionCode.DashboardRead]);
  } finally {
    await first.app.close();
  }

  const second = await createApp();

  try {
    const persisted = await requestJson<ApiSuccess<AdminRoleDto>>(
      second.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
    );
    assert.equal(persisted.status, 200);
    assert.equal(persisted.body.data.roleName, '运营客服-持久化更新');
    assert.equal(persisted.body.data.scopeLabel, 'Prisma 读回范围');
    assert.deepEqual(persisted.body.data.permissionCodes, [PlatformPermissionCode.DashboardRead]);
  } finally {
    if (originalPermissionCodes.length > 0) {
      await requestJson<ApiSuccess<AdminRoleDto>>(
        second.baseUrl,
        `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
        {
          method: 'PUT',
          headers: { 'content-type': 'application/json', 'x-admin-session-account-id': 'admin-rbac-prisma-restore' },
          body: JSON.stringify({
            roleName: originalRoleName,
            scopeLabel: originalScopeLabel,
            permissionCodes: originalPermissionCodes,
          }),
        },
      );
    }
    await second.app.close();
  }
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);

  return {
    status: response.status,
    body: await response.json() as T,
  };
}

if (process.argv[1]?.endsWith('rbac-permission-source-prisma-contract.test.ts')) {
  void runRbacPermissionSourcePrismaContract().then(() => {
    console.log('rbac permission source prisma contract passed');
  });
}
