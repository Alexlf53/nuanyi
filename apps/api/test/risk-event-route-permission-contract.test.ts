import 'reflect-metadata';

import assert from 'node:assert/strict';
import {
  BadRequestException,
  ExecutionContext,
  ForbiddenException,
  UnauthorizedException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import {
  PlatformPermissionCode,
  RiskLevel,
  RiskObjectType,
  RiskScenario,
  RiskStatus,
} from '@nuanyi/shared-kernel';

import { AdminRiskEventController } from '../src/modules/apps/admin/risk-events/risk-event.controller';
import { AdminRiskEventApplicationService } from '../src/modules/apps/admin/risk-events/risk-event.application-service';
import { AdminRiskEventPrismaRepository } from '../src/modules/apps/admin/risk-events/risk-event.prisma-repository';
import {
  AuditLogWriteEvent,
  InProcessAuditLogWriter,
} from '../src/modules/foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { AuthorizationPolicyService } from '../src/modules/foundation/auth/authorization-policy';
import { RoutePermissionGuard } from '../src/modules/foundation/auth/route-permission.guard';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';

type RiskRow = {
  id: string;
  objectType: string;
  objectId: string;
  scenario: string;
  level: string;
  status: string;
  action: string | null;
  reason: string | null;
  createdAt: Date;
  updatedAt: Date;
};

class RecordingAuditLogWriter extends InProcessAuditLogWriter {
  readonly events: AuditLogWriteEvent[] = [];

  override async write(event: AuditLogWriteEvent) {
    this.events.push(event);
    return super.write(event);
  }
}

function createRepository() {
  const rows: RiskRow[] = [];
  let nextId = 1;
  const prisma = {
    riskEvent: {
      findMany: async ({ skip, take }: { skip: number; take: number }) =>
        [...rows]
          .sort((left, right) => Number(right.createdAt) - Number(left.createdAt))
          .slice(skip, skip + take),
      count: async () => rows.length,
      findUnique: async ({ where }: { where: { id: string } }) =>
        rows.find((row) => row.id === where.id) ?? null,
      create: async ({ data }: { data: Omit<RiskRow, 'id' | 'createdAt' | 'updatedAt'> }) => {
        const timestamp = new Date(`2026-07-20T00:00:0${nextId}.000Z`);
        const row: RiskRow = {
          id: `risk-http-${nextId++}`,
          ...data,
          action: data.action ?? null,
          reason: data.reason ?? null,
          createdAt: timestamp,
          updatedAt: timestamp,
        };
        rows.push(row);
        return row;
      },
    },
  };

  return new AdminRiskEventPrismaRepository(prisma as never);
}

function createContext(handler: () => unknown, request: Record<string, unknown>): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => AdminRiskEventController,
    switchToHttp: () => ({ getRequest: () => request }),
  } as ExecutionContext;
}

function assertAuthError(error: unknown, type: typeof UnauthorizedException | typeof ForbiddenException, code: string) {
  const message = code === 'AUTH_REQUEST_CONTEXT_REQUIRED'
    ? '登录状态已失效'
    : code === 'AUTH_ADMIN_SESSION_REQUIRED'
      ? '平台登录状态必填'
      : '没有操作权限';
  assert.equal(error instanceof type, true);
  assert.deepEqual((error as UnauthorizedException | ForbiddenException).getResponse(), {
    success: false,
    error: {
      code,
      message,
    },
  });
}

function assertInvalidRiskEventError(error: unknown) {
  assert.equal(error instanceof BadRequestException, true);
  assert.equal((error as BadRequestException).getStatus(), 400);
  assert.deepEqual((error as BadRequestException).getResponse(), {
    success: false,
    error: {
      code: 'ADMIN_RISK_EVENT_INVALID_REQUEST',
      message: '风险事件请求参数不合法',
    },
  });
}

async function main() {
  const sessions = new AdminSessionService(new HeaderSessionAdapter());
  const audit = new RecordingAuditLogWriter();
  const controller = new AdminRiskEventController(
    new AdminRiskEventApplicationService(createRepository(), sessions, audit),
  );
  const guard = new RoutePermissionGuard(
    new Reflector(),
    new AuthorizationPolicyService(),
    new HeaderSessionAdapter(),
  );
  const session = sessions.resolve({ accountId: 'risk-admin' });
  const readContext = { ...session.requestContext, permissions: [PlatformPermissionCode.RiskRead] };
  const writeContext = { ...session.requestContext, permissions: [PlatformPermissionCode.RiskWrite] };
  const riskInput = {
    objectType: RiskObjectType.Company,
    objectId: 'company-risk-http',
    scenario: RiskScenario.ManualReport,
    level: RiskLevel.Low,
    status: RiskStatus.Open,
  };

  for (const handler of [
    AdminRiskEventController.prototype.list,
    AdminRiskEventController.prototype.get,
    AdminRiskEventController.prototype.create,
  ]) {
    await assert.rejects(
      guard.canActivate(createContext(handler, { headers: {} })),
      (error) => {
        assertAuthError(error, UnauthorizedException, 'AUTH_REQUEST_CONTEXT_REQUIRED');
        return true;
      },
    );
  }

  for (const handler of [AdminRiskEventController.prototype.list, AdminRiskEventController.prototype.get]) {
    await assert.rejects(
      guard.canActivate(createContext(handler, { requestContext: writeContext })),
      (error) => {
        assertAuthError(error, ForbiddenException, 'AUTH_PERMISSION_DENIED');
        return true;
      },
    );
  }
  await assert.rejects(
    guard.canActivate(createContext(AdminRiskEventController.prototype.create, { requestContext: readContext })),
    (error) => {
      assertAuthError(error, ForbiddenException, 'AUTH_PERMISSION_DENIED');
      return true;
    },
  );
  await assert.rejects(
    () => controller.list({ requestContext: { ...readContext, source: 'enterprise' } }, { page: '1', pageSize: '1' }),
    (error) => {
      assertAuthError(error, UnauthorizedException, 'AUTH_ADMIN_SESSION_REQUIRED');
      return true;
    },
  );

  assert.equal(
    await guard.canActivate(createContext(AdminRiskEventController.prototype.create, { requestContext: writeContext })),
    true,
  );
  for (const invalidInput of [
    { ...riskInput, objectType: 'not-a-risk-object' },
    { ...riskInput, objectId: '   ' },
    { ...riskInput, scenario: 'not-a-risk-scenario' },
    { ...riskInput, level: 'not-a-risk-level' },
    { ...riskInput, status: 'not-a-risk-status' },
    { ...riskInput, action: 'not-a-risk-action' },
    { ...riskInput, reason: 1 },
  ]) {
    await assert.rejects(
      () => controller.create({ requestContext: writeContext }, invalidInput as never),
      (error) => {
        assertInvalidRiskEventError(error);
        return true;
      },
    );
  }
  const created = await controller.create({ requestContext: writeContext }, riskInput);
  assert.equal(created.success, true);
  assert.equal(created.data.objectId, riskInput.objectId);
  assert.equal(
    audit.events.some((event) =>
      event.actorKind === 'admin' &&
      event.action === 'update' &&
      event.outcome === 'accepted' &&
      event.module === 'risk' &&
      event.correlationId === created.data.riskId &&
      event.targetObject === riskInput.objectId,
    ),
    true,
  );

  await controller.create({ requestContext: writeContext }, {
    ...riskInput,
    objectId: 'company-risk-http-second',
    level: RiskLevel.High,
  });
  assert.equal(
    await guard.canActivate(createContext(AdminRiskEventController.prototype.list, { requestContext: readContext })),
    true,
  );
  const list = await controller.list({ requestContext: readContext }, { page: '2', pageSize: '1' });
  assert.equal(list.success, true);
  assert.equal(list.data.pagination.totalItems, 2);
  assert.equal(list.data.pagination.totalPages, 2);
  assert.equal(list.data.pagination.page, 2);
  assert.equal(list.data.items.length, 1);
  assert.equal(
    await guard.canActivate(createContext(AdminRiskEventController.prototype.get, { requestContext: readContext })),
    true,
  );
  const detail = await controller.get({ requestContext: readContext }, created.data.riskId);
  assert.equal(detail.success, true);
  assert.equal(detail.data.riskId, created.data.riskId);
}

void main().then(() => console.log('risk event route permission contract passed'));
