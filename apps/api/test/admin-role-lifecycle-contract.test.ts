import 'reflect-metadata';

import assert from 'node:assert/strict';
import { ConflictException, INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { InProcessAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { AdminRbacApplicationService } from '../src/modules/apps/admin/rbac/rbac.application-service';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import type { RbacPermissionSourcePort, RbacRoleRecord } from '../src/modules/foundation/auth/rbac-permission-source';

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
  memberCount: number;
  protected: boolean;
  roleStatus: 'active' | 'disabled';
  scopeLabel: string;
  permissionCodes: PlatformPermissionCode[];
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

function adminHeaders(): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-admin-session-account-id': 'admin-role-lifecycle-1',
    'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
  };
}

function assertMessageContains(body: ApiErrorBody, expected: string) {
  const serialized = JSON.stringify(body);
  assert.equal(serialized.includes(expected), true);
}

async function runHttpContract() {
  const { app, baseUrl } = await createApp();

  try {
    const created = await requestJson<ApiSuccess<AdminRoleDto>>(
      baseUrl,
      '/api/v1/admin/settings/roles',
      {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify({
          roleId: 'platform_custom_ops',
          roleName: '自定义运营',
          scopeLabel: '自定义范围',
          permissionCodes: [PlatformPermissionCode.DashboardRead, PlatformPermissionCode.LeadRead],
        }),
      },
    );
    assert.equal(created.status, 201);
    assert.equal(created.body.data.roleId, 'platform_custom_ops');
    assert.equal(created.body.data.roleName, '自定义运营');
    assert.equal(created.body.data.protected, false);
    assert.equal(created.body.data.roleStatus, 'active');
    assert.equal(created.body.data.memberCount, 0);
    assert.deepEqual(created.body.data.permissionCodes, [
      PlatformPermissionCode.DashboardRead,
      PlatformPermissionCode.LeadRead,
    ]);

    const detail = await requestJson<ApiSuccess<AdminRoleDto>>(
      baseUrl,
      '/api/v1/admin/settings/roles/platform_custom_ops',
    );
    assert.equal(detail.status, 200);
    assert.equal(detail.body.data.protected, false);
    assert.equal(detail.body.data.roleStatus, 'active');

    const disabled = await requestJson<ApiSuccess<AdminRoleDto>>(
      baseUrl,
      '/api/v1/admin/settings/roles/platform_custom_ops/status',
      {
        method: 'PATCH',
        headers: adminHeaders(),
        body: JSON.stringify({ roleStatus: 'disabled' }),
      },
    );
    assert.equal(disabled.status, 200);
    assert.equal(disabled.body.data.roleStatus, 'disabled');

    const deleteProtected = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'DELETE',
        headers: adminHeaders(),
      },
    );
    assert.equal(deleteProtected.status, 409);
    assertMessageContains(deleteProtected.body, '受保护角色不允许删除');

    const disableProtected = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}/status`,
      {
        method: 'PATCH',
        headers: adminHeaders(),
        body: JSON.stringify({ roleStatus: 'disabled' }),
      },
    );
    assert.equal(disableProtected.status, 409);
    assertMessageContains(disableProtected.body, '受保护角色不允许停用');

    const deleted = await requestJson<ApiSuccess<{ deleted: true }>>(
      baseUrl,
      '/api/v1/admin/settings/roles/platform_custom_ops',
      {
        method: 'DELETE',
        headers: adminHeaders(),
      },
    );
    assert.equal(deleted.status, 200);
    assert.deepEqual(deleted.body.data, { deleted: true });
  } finally {
    await app.close();
  }
}

async function runMemberBindingProtectionContract() {
  const auditLog = new InProcessAuditLogWriter();
  const protectedSource: RbacPermissionSourcePort = {
    async listRoles() {
      return [];
    },
    async getRole() {
      return {
        roleId: 'platform_bound_role',
        roleName: '已绑定角色',
        memberCount: 2,
        protected: false,
        roleStatus: 'active',
        scopeLabel: '已绑定',
        permissionCodes: [PlatformPermissionCode.DashboardRead],
        updatedAtLabel: '刚刚',
      } satisfies RbacRoleRecord;
    },
    async saveRolePermissions() {
      return null;
    },
    async updateRoleProfile() {
      return null;
    },
    async createRole() {
      throw new Error('not used');
    },
    async updateRoleStatus() {
      throw new Error('not used');
    },
    async deleteRole() {
      throw new Error('should not delete bound role');
    },
  };

  const service = new AdminRbacApplicationService(
    auditLog,
    new AdminSessionService(),
    protectedSource,
  );

  await assert.rejects(
    () => service.deleteRole('platform_bound_role', { accountId: 'admin-role-lifecycle-1' }),
    (error) => {
      assert.equal(error instanceof ConflictException, true);
      assertMessageContains(error.getResponse() as ApiErrorBody, '已绑定账号的角色不允许删除');
      return true;
    },
  );
}

async function main() {
  await runHttpContract();
  await runMemberBindingProtectionContract();
}

void main().then(() => {
  console.log('admin role lifecycle contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
