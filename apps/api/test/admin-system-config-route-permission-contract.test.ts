import 'reflect-metadata';

import assert from 'node:assert/strict';
import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';

import { AdminSystemConfigController } from '../src/modules/apps/admin/system-config/system-config.controller';
import { AuthorizationPolicyService } from '../src/modules/foundation/auth/authorization-policy';
import { RoutePermissionGuard } from '../src/modules/foundation/auth/route-permission.guard';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';

function context(handler: () => unknown, request: Record<string, unknown>): ExecutionContext {
  return {
    getHandler: () => handler,
    getClass: () => AdminSystemConfigController,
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

async function assertRoute(handler: () => unknown) {
  const guard = new RoutePermissionGuard(
    new Reflector(),
    new AuthorizationPolicyService(),
    new HeaderSessionAdapter(),
  );
  const session = new AdminSessionService(new HeaderSessionAdapter()).resolve({ accountId: 'system-config-guard-admin' });

  await assert.rejects(
    guard.canActivate(context(handler, { headers: {} })),
    (error) => {
      assertAuthError(error, UnauthorizedException, 'AUTH_REQUEST_CONTEXT_REQUIRED');
      return true;
    },
  );
  await assert.rejects(
    guard.canActivate(context(handler, { requestContext: { ...session.requestContext, permissions: [] } })),
    (error) => {
      assertAuthError(error, ForbiddenException, 'AUTH_PERMISSION_DENIED');
      return true;
    },
  );
  assert.equal(
    await guard.canActivate(context(handler, {
      requestContext: { ...session.requestContext, permissions: [PlatformPermissionCode.RoleWrite] },
    })),
    true,
  );
}

async function main() {
  await assertRoute(AdminSystemConfigController.prototype.list);
  await assertRoute(AdminSystemConfigController.prototype.update);
}

void main().then(() => console.log('admin system config route permission contract passed'));
