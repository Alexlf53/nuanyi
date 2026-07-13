import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import {
  AuditLogPrismaDelegate,
  AuditLogPrismaRow,
  PrismaAuditLogWriter,
} from '../src/modules/foundation/audit-log/audit-log.prisma-writer';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface OperationLogList {
  items: Array<{
    operatorName: string;
    module: string;
    action: string;
    targetObject: string;
    afterStatus: string | null;
    result: string;
    operatedAt: string;
  }>;
  pagination: { page: number; pageSize: number; totalItems: number; totalPages: number };
}

const DATABASE_URL = process.env.DATABASE_URL?.trim();

function createPrismaWriterDouble() {
  const rows: Array<AuditLogPrismaRow & { id: number }> = [];
  const findManyCalls: any[] = [];
  const countCalls: any[] = [];

  const matches = (row: AuditLogPrismaRow & { id: number }, where: any) => {
    if (where.module && row.module !== where.module) return false;
    if (where.result && row.result !== where.result) return false;
    return !where.OR || where.OR.some((condition: any) => {
      const [field, query] = Object.entries(condition)[0] as [keyof AuditLogPrismaRow, { contains: string }];
      return String(row[field] ?? '').toLowerCase().includes(query.contains.toLowerCase());
    });
  };
  const matchingRows = (where: any) => rows.filter((row) => matches(row, where));
  const delegate: AuditLogPrismaDelegate = {
    async create({ data }) {
      rows.push({ ...data, id: rows.length + 1 });
    },
    async findMany(args) {
      findManyCalls.push(args);
      const ordered = matchingRows(args.where ?? {}).sort((left, right) =>
        right.operatedAt.getTime() - left.operatedAt.getTime() || right.id - left.id,
      );
      return ordered.slice(args.skip ?? 0, (args.skip ?? 0) + (args.take ?? ordered.length));
    },
    async count(args) {
      countCalls.push(args);
      return matchingRows(args.where ?? {}).length;
    },
  };

  return { delegate, findManyCalls, countCalls };
}

async function runPrismaWriterPaginationContract() {
  const double = createPrismaWriterDouble();
  const firstWriter = new PrismaAuditLogWriter({ auditLog: double.delegate });
  await firstWriter.write({ category: 'auditReviewActions', operatorName: 'match-older', module: '平台设置', actionLabel: '保存角色权限', targetObject: '角色:older', result: '成功', operatedAt: '2026-07-13T10:00:00.000Z' });
  await firstWriter.write({ category: 'auditReviewActions', operatorName: 'match-newer', module: '平台设置', actionLabel: '保存角色权限', targetObject: '角色:newer', result: '成功', operatedAt: '2026-07-13T10:02:00.000Z' });
  await firstWriter.write({ category: 'auditReviewActions', operatorName: 'other', module: '审核中心', actionLabel: '审核职位', targetObject: '职位:job-1', result: '失败', operatedAt: '2026-07-13T10:01:00.000Z' });

  const restartedWriter = new PrismaAuditLogWriter({ auditLog: double.delegate });
  const firstPage = await restartedWriter.listPage({ keyword: 'match', module: '平台设置', result: '成功', page: 1, pageSize: 1 });
  assert.equal(firstPage.total, 2);
  assert.equal(firstPage.items[0].targetObject, '角色:newer');
  assert.deepEqual(double.findManyCalls.at(-1), {
    where: {
      module: '平台设置',
      result: '成功',
      OR: [
        { operatorName: { contains: 'match', mode: 'insensitive' } },
        { module: { contains: 'match', mode: 'insensitive' } },
        { actionLabel: { contains: 'match', mode: 'insensitive' } },
        { targetObject: { contains: 'match', mode: 'insensitive' } },
      ],
    },
    orderBy: [{ operatedAt: 'desc' }, { id: 'desc' }],
    skip: 0,
    take: 1,
  });
  assert.deepEqual(double.countCalls.at(-1), { where: double.findManyCalls.at(-1).where });

  const secondPage = await restartedWriter.listPage({ keyword: 'match', module: '平台设置', result: '成功', page: 2, pageSize: 1 });
  assert.equal(secondPage.items[0].targetObject, '角色:older');
  assert.equal(secondPage.total, 2);
  assert.equal(double.findManyCalls.at(-1).skip, 1);
  assert.equal(double.findManyCalls.at(-1).take, 1);

  const emptyPage = await restartedWriter.listPage({ keyword: 'match', module: '平台设置', result: '成功', page: 3, pageSize: 1 });
  assert.deepEqual(emptyPage, { items: [], total: 2 });
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required for audit log Prisma writer contract');

  process.env.NUNYI_API_AUDIT_LOG_WRITER = 'prisma';
  const app = await NestFactory.create(AppModule, { logger: false, abortOnError: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  const body = await response.json() as T;

  return { status: response.status, body };
}

async function main() {
  await runPrismaWriterPaginationContract();
  const uniqueOperator = `admin-audit-log-prisma-${Date.now()}`;
  const headers = {
    'content-type': 'application/json',
    'x-admin-session-account-id': uniqueOperator,
    'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
  };

  let runtime = await createApp();
  try {
    const savedRole = await requestJson<ApiSuccess<{ roleId: string }>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/roles/${PlatformRoleCode.ServiceStaff}`,
      {
        method: 'PUT',
        headers,
        body: JSON.stringify({ permissionCodes: [PlatformPermissionCode.DashboardRead] }),
      },
    );
    assert.equal(savedRole.status, 200);
  } finally {
    await runtime.app.close();
  }

  runtime = await createApp();
  try {
    const logs = await requestJson<ApiSuccess<OperationLogList>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/operation-logs?keyword=${encodeURIComponent(uniqueOperator)}&module=${encodeURIComponent('平台设置')}&result=${encodeURIComponent('成功')}&page=1&pageSize=1`,
      { headers },
    );
    assert.equal(logs.status, 200);
    assert.equal(logs.body.success, true);
    assert.equal(logs.body.data.pagination.page, 1);
    assert.equal(logs.body.data.pagination.pageSize, 1);
    assert.equal(logs.body.data.pagination.totalItems > 0, true);

    const roleLog = logs.body.data.items.find((item) => item.operatorName === uniqueOperator);
    assert.ok(roleLog, 'operation log should survive API restart through Prisma writer');
    assert.equal(roleLog.module, '平台设置');
    assert.equal(roleLog.action, '保存角色权限');
    assert.equal(roleLog.targetObject, `角色:${PlatformRoleCode.ServiceStaff}`);
    assert.equal(roleLog.afterStatus, '已保存');
    assert.equal(roleLog.result, '成功');
    assert.match(roleLog.operatedAt, /^\d{4}-\d{2}-\d{2}T/);
    const empty = await requestJson<ApiSuccess<OperationLogList>>(runtime.baseUrl, `/api/v1/admin/settings/operation-logs?keyword=${encodeURIComponent(uniqueOperator)}&page=2&pageSize=1`, { headers });
    assert.equal(empty.body.data.items.length, 0);
  } finally {
    await runtime.app.close();
  }
}

void main().then(() => {
  console.log('audit log Prisma writer contract passed');
});
