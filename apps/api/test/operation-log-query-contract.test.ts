import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import {
  InProcessAuditLogWriter,
  ProductionAuditLogWriterAdapter,
} from '../src/modules/foundation/audit-log/audit-log-writer';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface OperationLogList {
  items: Array<{
    logId: string;
    operatorName: string;
    module: string;
    action: string;
    targetObject: string;
    beforeStatus: string | null;
    afterStatus: string | null;
    result: string;
    operatedAt: string;
  }>;
  pagination: { page: number; pageSize: number; totalItems: number; totalPages: number };
}

async function createApp(mode: 'header' | 'real' = 'header'): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  if (mode === 'real') {
    assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  }
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

async function runOperationLogQueryContract() {
  const { app, baseUrl, prisma } = await createApp('header');
  const adminPhone = `137${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
  const staffPhone = `138${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
  const adminToken = `operation-log-admin-${randomUUID()}`;
  const staffToken = `operation-log-staff-${randomUUID()}`;

  try {
    const headers = {
      'content-type': 'application/json',
      'x-admin-session-account-id': 'admin-operation-log-1',
      'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
    };
    const savedRole = await requestJson<ApiSuccess<{ roleId: string }>>(
      baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers,
        body: JSON.stringify({
          roleName: '运营客服-日志更新',
          scopeLabel: '日志范围',
          permissionCodes: [PlatformPermissionCode.DashboardRead],
        }),
      },
    );
    assert.equal(savedRole.status, 200);

    const logs = await requestJson<ApiSuccess<OperationLogList>>(
      baseUrl,
      '/api/v1/admin/settings/operation-logs?page=1&pageSize=1&module=%E5%B9%B3%E5%8F%B0%E8%AE%BE%E7%BD%AE&result=%E6%88%90%E5%8A%9F&keyword=%E8%A7%92%E8%89%B2',
      { headers },
    );
    assert.equal(logs.status, 200);
    assert.equal(logs.body.success, true);
    assert.equal(logs.body.data.pagination.page, 1);
    assert.equal(logs.body.data.pagination.pageSize, 1);
    assert.equal(logs.body.data.pagination.totalItems > 0, true);

    const roleLog = logs.body.data.items.find((item) => item.targetObject.includes(PlatformRoleCode.ServiceStaff));
    assert.ok(roleLog);
    assert.equal(roleLog.operatorName, 'admin-operation-log-1');
    assert.equal(roleLog.module, '平台设置');
    assert.equal(roleLog.action, '保存角色权限');
    assert.equal(roleLog.targetObject, `角色:${PlatformRoleCode.ServiceStaff}`);
    assert.equal(roleLog.beforeStatus, null);
    assert.equal(roleLog.afterStatus, '已保存');
    assert.equal(roleLog.result, '成功');
    assert.match(roleLog.operatedAt, /^\d{4}-\d{2}-\d{2}T/);
    const invalidPagination = await requestJson<ApiSuccess<OperationLogList>>(
      baseUrl,
      '/api/v1/admin/settings/operation-logs?page=foo&pageSize=bar',
      { headers },
    );
    assert.equal(invalidPagination.status, 200);
    assert.equal(invalidPagination.body.data.pagination.page, 1);
    assert.equal(invalidPagination.body.data.pagination.pageSize, 20);
    const empty = await requestJson<ApiSuccess<OperationLogList>>(baseUrl, '/api/v1/admin/settings/operation-logs?page=999&pageSize=1', { headers });
    assert.equal(empty.body.data.items.length, 0);
    assert.equal(empty.body.data.pagination.totalItems > 0, true);

    const persistedAdmin = await requestJson<ApiSuccess<{ accountId: string }>>(
      baseUrl,
      '/api/v1/admin/settings/accounts',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: '日志 persisted 管理员', phone: adminPhone, roleId: PlatformRoleCode.PlatformAdmin }),
      },
    );
    assert.equal(persistedAdmin.status, 201, JSON.stringify(persistedAdmin.body));

    const persistedStaff = await requestJson<ApiSuccess<{ accountId: string }>>(
      baseUrl,
      '/api/v1/admin/settings/accounts',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({ name: '日志 persisted 低权限', phone: staffPhone, roleId: PlatformRoleCode.ServiceStaff }),
      },
    );
    assert.equal(persistedStaff.status, 201, JSON.stringify(persistedStaff.body));

    const adminAccountId = persistedAdmin.body.data.accountId;
    const staffAccountId = persistedStaff.body.data.accountId;

    await prisma.authSession.upsert({
      where: { token: adminToken },
      create: {
        token: adminToken,
        surface: 'admin',
        accountId: adminAccountId,
        roleCode: PlatformRoleCode.PlatformAdmin,
        mustChangePassword: true,
      },
      update: {
        accountId: adminAccountId,
        roleCode: PlatformRoleCode.PlatformAdmin,
        mustChangePassword: true,
      },
    });
    await prisma.authSession.upsert({
      where: { token: staffToken },
      create: {
        token: staffToken,
        surface: 'admin',
        accountId: staffAccountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
      update: {
        accountId: staffAccountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
    });
  } finally {
    await app.close();
  }

  const realRuntime = await createApp('real');
  try {
    const highPrivilegeRead = await requestJson<ApiSuccess<OperationLogList>>(
      realRuntime.baseUrl,
      '/api/v1/admin/settings/operation-logs?page=1&pageSize=1',
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
          'x-admin-session-account-id': 'ignored-by-real-session',
        },
      },
    );
    assert.equal(highPrivilegeRead.status, 200, JSON.stringify(highPrivilegeRead.body));
    assert.equal(highPrivilegeRead.body.data.pagination.page, 1);

    const forgedRoleDenied = await requestJson<{ success: false; error: { code: string } }>(
      realRuntime.baseUrl,
      '/api/v1/admin/settings/operation-logs?page=1&pageSize=1',
      {
        headers: {
          authorization: `Bearer ${staffToken}`,
          'x-admin-session-account-id': 'ignored-by-real-session',
          'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
        },
      },
    );
    assert.equal(forgedRoleDenied.status, 403, JSON.stringify(forgedRoleDenied.body));
    assert.equal(forgedRoleDenied.body.error.code, 'AUTH_PERMISSION_DENIED');
  } finally {
    await realRuntime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

async function runWriterFilterContract() {
  for (const writer of [new InProcessAuditLogWriter(), new ProductionAuditLogWriterAdapter()]) {
    await writer.write({
      category: 'auditReviewActions',
      operatorName: 'admin-filter-match',
      module: '平台设置',
      actionLabel: '保存角色权限',
      targetObject: '角色:service_staff',
      result: '成功',
      operatedAt: '2026-07-13T10:00:00.000Z',
    });
    await writer.write({
      category: 'auditReviewActions',
      operatorName: 'admin-filter-other',
      module: '审核中心',
      actionLabel: '审核职位',
      targetObject: '职位:job-1',
      result: '失败',
      operatedAt: '2026-07-13T10:01:00.000Z',
    });
    await writer.write({
      category: 'auditReviewActions',
      operatorName: 'admin-filter-match',
      module: '平台设置',
      actionLabel: '保存角色权限',
      targetObject: '角色:platform_admin',
      result: '成功',
      operatedAt: '2026-07-13T10:02:00.000Z',
    });
    await writer.write({
      category: 'auditReviewActions',
      operatorName: 'admin-filter-match',
      module: '平台设置',
      actionLabel: '保存角色权限',
      targetObject: '角色:latest-first',
      result: '成功',
      operatedAt: '2026-07-13T10:03:00.000Z',
    });
    await writer.write({
      category: 'auditReviewActions',
      operatorName: 'admin-filter-match',
      module: '平台设置',
      actionLabel: '保存角色权限',
      targetObject: '角色:latest-tie',
      result: '成功',
      operatedAt: '2026-07-13T10:03:00.000Z',
    });

    const filtered = await writer.listPage({
      keyword: 'service_staff',
      module: '平台设置',
      result: '成功',
      page: 1,
      pageSize: 10,
    });
    assert.equal(filtered.total, 1);
    assert.equal(filtered.items[0].targetObject, '角色:service_staff');

    const firstPage = await writer.listPage({ page: 1, pageSize: 2 });
    assert.deepEqual(firstPage.items.map((item) => item.targetObject), ['角色:latest-tie', '角色:latest-first']);

    const secondPage = await writer.listPage({ page: 2, pageSize: 2 });
    assert.equal(secondPage.total, 5);
    assert.deepEqual(secondPage.items.map((item) => item.targetObject), ['角色:platform_admin', '职位:job-1']);
  }
}

if (process.argv[1]?.endsWith('operation-log-query-contract.test.ts')) {
  void Promise.all([runOperationLogQueryContract(), runWriterFilterContract()])
    .then(() => {
      console.log('operation log query contract passed');
    })
    .catch((error) => {
      console.error(error);
      process.exitCode = 1;
    });
}
