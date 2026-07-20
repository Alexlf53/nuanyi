import assert from 'node:assert/strict';
import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { AdminRiskEventController } from '../src/modules/apps/admin/risk-events/risk-event.controller';
import { AuthorizationPolicyService } from '../src/modules/foundation/auth/authorization-policy';
import { RoutePermissionGuard } from '../src/modules/foundation/auth/route-permission.guard';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';
function context(handler: () => unknown, request: Record<string, unknown>): ExecutionContext { return { getHandler: () => handler, getClass: () => AdminRiskEventController, switchToHttp: () => ({ getRequest: () => request }) } as ExecutionContext; }
async function assertGuard(handler: () => unknown, permission: PlatformPermissionCode) {
  const guard = new RoutePermissionGuard(new Reflector(), new AuthorizationPolicyService());
  const session = new AdminSessionService(new HeaderSessionAdapter()).resolve({ accountId: 'risk-admin' });
  await assert.rejects(guard.canActivate(context(handler, {})), UnauthorizedException);
  await assert.rejects(guard.canActivate(context(handler, { requestContext: { ...session.requestContext, permissions: [] } })), ForbiddenException);
  assert.equal(await guard.canActivate(context(handler, { requestContext: { ...session.requestContext, permissions: [permission] } })), true);
}
void (async () => { await assertGuard(AdminRiskEventController.prototype.list, PlatformPermissionCode.RiskRead); await assertGuard(AdminRiskEventController.prototype.get, PlatformPermissionCode.RiskRead); await assertGuard(AdminRiskEventController.prototype.create, PlatformPermissionCode.RiskWrite); console.log('risk event route permission contract passed'); })();
