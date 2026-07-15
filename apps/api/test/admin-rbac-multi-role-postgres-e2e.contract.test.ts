import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { AuthorizationPolicyService } from '../src/modules/foundation/auth/authorization-policy';
import { SESSION_ADAPTER } from '../src/modules/foundation/auth/session-adapter';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface AdminAccountRoleDto {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
}

interface AdminAccountDto {
  accountId: string;
  name: string;
  phone: string;
  status: 'active' | 'disabled';
  roles: AdminAccountRoleDto[];
}

interface AdminSessionAdapterLike {
  resolveAdminAsync(headers: { authorization: string }): Promise<{
    accountId: string;
    roles: PlatformRoleCode[];
    permissions: PlatformPermissionCode[];
    requestContext: {
      permissions: PlatformPermissionCode[];
      roles: PlatformRoleCode[];
    };
  } | null>;
}

async function createApp(
  mode: 'header' | 'real',
): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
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

function adminHeaders(roleCode: PlatformRoleCode = PlatformRoleCode.PlatformAdmin): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-admin-session-account-id': 'admin-account-role-binding-root',
    'x-admin-session-role-code': roleCode,
  };
}

function assertPermissionUnion(session: {
  roles: PlatformRoleCode[];
  permissions: PlatformPermissionCode[];
  requestContext: { permissions: PlatformPermissionCode[]; roles: PlatformRoleCode[] };
}) {
  assert.deepEqual(
    [...session.roles].sort(),
    [PlatformRoleCode.Auditor, PlatformRoleCode.ServiceSupervisor],
  );
  assert.equal(session.permissions.includes(PlatformPermissionCode.AuditRead), true);
  assert.equal(session.permissions.includes(PlatformPermissionCode.LeadAssign), true);
  assert.equal(session.requestContext.permissions.includes(PlatformPermissionCode.AuditRead), true);
  assert.equal(session.requestContext.permissions.includes(PlatformPermissionCode.LeadAssign), true);
  assert.deepEqual(
    [...session.requestContext.roles].sort(),
    [PlatformRoleCode.Auditor, PlatformRoleCode.ServiceSupervisor],
  );

  const policy = new AuthorizationPolicyService();
  policy.assertRoutePermission(session.requestContext, 'admin.disabilityCertification.tasks.list');
  policy.assertRoutePermission(session.requestContext, 'admin.applicationLeads.assign');

  assert.throws(
    () => policy.assertRoutePermission(session.requestContext, 'admin.settings.risk.write'),
    (error: unknown) => JSON.stringify((error as { getResponse?: () => unknown }).getResponse?.()).includes('AUTH_PERMISSION_DENIED'),
  );
}

async function main() {
  const phone = `139${String(Date.now()).slice(-8)}`;
  const writerPhone = `137${String(Date.now()).slice(-8)}`;
  const lowPrivilegePhone = `138${String(Date.now()).slice(-8)}`;
  const sessionToken = `admin-rbac-pg-e2e-${randomUUID()}`;
  const writerToken = `admin-rbac-pg-writer-${randomUUID()}`;
  const lowPrivilegeToken = `admin-rbac-pg-low-${randomUUID()}`;
  let accountId = '';
  let writerAccountId = '';
  let lowPrivilegeAccountId = '';

  const bootstrap = await createApp('header');
  try {
    const created = await requestJson<ApiSuccess<AdminAccountDto>>(
      bootstrap.baseUrl,
      '/api/v1/admin/settings/accounts',
      {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify({ name: '平台多角色 E2E 账号', phone, roleId: PlatformRoleCode.ServiceSupervisor }),
      },
    );
    assert.equal(created.status, 201, JSON.stringify(created.body));
    accountId = created.body.data.accountId;

    const lowPrivilegeCreated = await requestJson<ApiSuccess<AdminAccountDto>>(
      bootstrap.baseUrl,
      '/api/v1/admin/settings/accounts',
      {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify({ name: '平台低权限 E2E 账号', phone: lowPrivilegePhone, roleId: PlatformRoleCode.ServiceStaff }),
      },
    );
    assert.equal(lowPrivilegeCreated.status, 201, JSON.stringify(lowPrivilegeCreated.body));
    lowPrivilegeAccountId = lowPrivilegeCreated.body.data.accountId;

    const writerCreated = await requestJson<ApiSuccess<AdminAccountDto>>(
      bootstrap.baseUrl,
      '/api/v1/admin/settings/accounts',
      {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify({ name: '平台角色写入 E2E 账号', phone: writerPhone, roleId: PlatformRoleCode.PlatformAdmin }),
      },
    );
    assert.equal(writerCreated.status, 201, JSON.stringify(writerCreated.body));
    writerAccountId = writerCreated.body.data.accountId;

    const rebound = await requestJson<ApiSuccess<AdminAccountDto>>(
      bootstrap.baseUrl,
      `/api/v1/admin/settings/accounts/${accountId}/roles`,
      {
        method: 'PUT',
        headers: adminHeaders(),
        body: JSON.stringify({ roleIds: [PlatformRoleCode.ServiceSupervisor, PlatformRoleCode.Auditor] }),
      },
    );
    assert.equal(rebound.status, 200, JSON.stringify(rebound.body));
    assert.deepEqual(
      rebound.body.data.roles.map((item) => item.roleId).sort(),
      [PlatformRoleCode.Auditor, PlatformRoleCode.ServiceSupervisor],
    );

    const listed = await requestJson<ApiSuccess<{ items: AdminAccountRoleDto[] }>>(
      bootstrap.baseUrl,
      `/api/v1/admin/settings/accounts/${accountId}/roles`,
      { headers: adminHeaders() },
    );
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    assert.deepEqual(
      listed.body.data.items.map((item) => item.roleId).sort(),
      [PlatformRoleCode.Auditor, PlatformRoleCode.ServiceSupervisor],
    );

    const bindingRows = await bootstrap.prisma.rbacAccountRole.findMany({
      where: { accountId },
      orderBy: { roleId: 'asc' },
      select: { roleId: true },
    });
    assert.deepEqual(
      bindingRows.map((row) => row.roleId),
      ['platform:auditor', 'platform:service_supervisor'],
    );

    await bootstrap.prisma.authSession.upsert({
      where: { token: sessionToken },
      create: {
        token: sessionToken,
        surface: 'admin',
        accountId,
        roleCode: PlatformRoleCode.ServiceSupervisor,
        mustChangePassword: true,
      },
      update: {
        accountId,
        roleCode: PlatformRoleCode.ServiceSupervisor,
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
  } finally {
    await bootstrap.app.close();
  }

  const runtime = await createApp('real');
  try {
    const adapter = runtime.app.get(SESSION_ADAPTER) as AdminSessionAdapterLike;
    const session = await adapter.resolveAdminAsync({
      authorization: `Bearer ${sessionToken}`,
    });

    assert.ok(session);
    assert.equal(session.accountId, accountId);
    assertPermissionUnion(session);

    const writeWithoutRoleHeader = await requestJson<ApiSuccess<{ roleId: string }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${writerToken}`,
        },
        body: JSON.stringify({ permissionCodes: [PlatformPermissionCode.DashboardRead] }),
      },
    );
    assert.equal(writeWithoutRoleHeader.status, 200, JSON.stringify(writeWithoutRoleHeader.body));

    const writeWithForgedRoleHeader = await requestJson<{ success: false; error: { code: string } }>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${lowPrivilegeToken}`,
          'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
        },
        body: JSON.stringify({ permissionCodes: [PlatformPermissionCode.DashboardRead] }),
      },
    );
    assert.equal(writeWithForgedRoleHeader.status, 403, JSON.stringify(writeWithForgedRoleHeader.body));
    assert.equal(writeWithForgedRoleHeader.body.error.code, 'AUTH_PERMISSION_DENIED');
  } finally {
    await runtime.app.close();
  }

  const restarted = await createApp('real');
  try {
    const adapter = restarted.app.get(SESSION_ADAPTER) as AdminSessionAdapterLike;
    const session = await adapter.resolveAdminAsync({
      authorization: `Bearer ${sessionToken}`,
    });

    assert.ok(session);
    assert.equal(session.accountId, accountId);
    assertPermissionUnion(session);
  } finally {
    await restarted.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => {
  console.log('admin rbac multi-role postgres e2e contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
