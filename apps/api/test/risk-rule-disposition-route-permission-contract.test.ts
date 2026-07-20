import 'reflect-metadata';

import assert from 'node:assert/strict';
import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';

import { AdminRiskEventController } from '../src/modules/apps/admin/risk-events/risk-event.controller';
import { AdminRiskRuleController } from '../src/modules/apps/admin/risk-events/risk-rule.controller';
import { AuthorizationPolicyService } from '../src/modules/foundation/auth/authorization-policy';
import { RoutePermissionGuard } from '../src/modules/foundation/auth/route-permission.guard';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';

function context(
  controller: typeof AdminRiskEventController | typeof AdminRiskRuleController,
  handler: () => unknown,
  request: Record<string, unknown>,
): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => controller,
    switchToHttp: () => ({ getRequest: () => request }),
  } as ExecutionContext;
}

function assertAuthError(error: unknown, type: typeof UnauthorizedException | typeof ForbiddenException, code: string) {
  assert.equal(error instanceof type, true);
  assert.deepEqual((error as UnauthorizedException | ForbiddenException).getResponse(), {
    success: false,
    error: {
      code,
      message: code === 'AUTH_REQUEST_CONTEXT_REQUIRED' ? '登录状态已失效' : '没有操作权限',
    },
  });
}

async function assertRoute(
  controller: typeof AdminRiskEventController | typeof AdminRiskRuleController,
  handler: () => unknown,
  permission: PlatformPermissionCode,
) {
  const sessions = new AdminSessionService(new HeaderSessionAdapter());
  const session = sessions.resolve({ accountId: 'risk-rule-permission-admin' });
  const guard = new RoutePermissionGuard(
    new Reflector(),
    new AuthorizationPolicyService(),
    new HeaderSessionAdapter(),
  );

  await assert.rejects(
    guard.canActivate(context(controller, handler, { headers: {} })),
    (error) => {
      assertAuthError(error, UnauthorizedException, 'AUTH_REQUEST_CONTEXT_REQUIRED');
      return true;
    },
  );
  await assert.rejects(
    guard.canActivate(context(controller, handler, {
      requestContext: { ...session.requestContext, permissions: [] },
    })),
    (error) => {
      assertAuthError(error, ForbiddenException, 'AUTH_PERMISSION_DENIED');
      return true;
    },
  );
  assert.equal(await guard.canActivate(context(controller, handler, {
    requestContext: { ...session.requestContext, permissions: [permission] },
  })), true);
}

async function main() {
  await assertRoute(AdminRiskRuleController, AdminRiskRuleController.prototype.list, PlatformPermissionCode.RiskRead);
  for (const handler of [
    AdminRiskRuleController.prototype.create,
    AdminRiskRuleController.prototype.update,
    AdminRiskRuleController.prototype.setEnabled,
    AdminRiskEventController.prototype.disposition,
  ]) {
    await assertRoute(
      handler === AdminRiskEventController.prototype.disposition
        ? AdminRiskEventController
        : AdminRiskRuleController,
      handler,
      PlatformPermissionCode.RiskWrite,
    );
  }
}

void main().then(() => console.log('risk rule disposition route permission contract passed'));
