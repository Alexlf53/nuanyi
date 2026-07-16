import 'reflect-metadata';

import assert from 'node:assert/strict';
import { ExecutionContext, ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { EnterpriseApplicationController } from '../src/modules/apps/enterprise/applications/application.controller';
import { AuthorizationPolicyService } from '../src/modules/foundation/auth/authorization-policy';
import {
  REQUIRE_ROUTE_PERMISSION_METADATA_KEY,
} from '../src/modules/foundation/auth/route-permission.decorator';
import { RoutePermissionGuard } from '../src/modules/foundation/auth/route-permission.guard';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';
import {
  ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS,
  getRoutePermissionMetadata,
} from '../src/modules/foundation/auth/route-permission-registry';

function createExecutionContext(request: Record<string, unknown>): ExecutionContext {
  return {
    getHandler: () => EnterpriseApplicationController.prototype.downloadAttachment,
    getClass: () => EnterpriseApplicationController,
    switchToHttp: () => ({ getRequest: () => request }),
  } as ExecutionContext;
}

function assertAuthError(error: unknown, type: typeof UnauthorizedException | typeof ForbiddenException, code: string) {
  assert.equal(error instanceof type, true);
  assert.deepEqual((error as UnauthorizedException | ForbiddenException).getResponse(), {
    success: false,
    error: { code, message: code === 'AUTH_REQUEST_CONTEXT_REQUIRED' ? '登录状态已失效' : '没有操作权限' },
  });
}

async function runEnterpriseApplicationAttachmentDownloadPermissionContract() {
  const reflector = new Reflector();
  const policy = new AuthorizationPolicyService();
  const guard = new RoutePermissionGuard(reflector, policy);
  const handler = EnterpriseApplicationController.prototype.downloadAttachment;
  const session = new EnterpriseSessionService(new HeaderSessionAdapter()).resolve({
    companyId: 'company-attachment-guard',
    accountId: 'enterprise-attachment-guard',
  });

  assert.equal(
    reflector.get(REQUIRE_ROUTE_PERMISSION_METADATA_KEY, handler),
    'enterprise.applications.downloadAttachment',
  );
  assert.deepEqual(
    ENTERPRISE_RBAC_P0_ROUTE_PERMISSIONS['enterprise.applications.downloadAttachment'],
    [EnterprisePermissionCode.ApplicationView],
  );
  assert.deepEqual(getRoutePermissionMetadata('enterprise.applications.downloadAttachment'), {
    surface: 'enterprise',
    action: 'read',
    permissions: [EnterprisePermissionCode.ApplicationView],
    dataScope: 'enterprise_company',
    runtimeEnforced: true,
    runtimeEnforcementStage: 'runtime_enforced',
  });

  assert.equal(await guard.canActivate(createExecutionContext({ requestContext: session.requestContext })), true);
  await assert.rejects(
    guard.canActivate(createExecutionContext({})),
    (error) => {
      assertAuthError(error, UnauthorizedException, 'AUTH_REQUEST_CONTEXT_REQUIRED');
      return true;
    },
  );
  await assert.rejects(
    guard.canActivate(createExecutionContext({
      requestContext: { ...session.requestContext, permissions: [] },
    })),
    (error) => {
      assertAuthError(error, ForbiddenException, 'AUTH_PERMISSION_DENIED');
      return true;
    },
  );
}

if (process.argv[1]?.endsWith('enterprise-application-attachment-download-permission-contract.test.ts')) {
  void runEnterpriseApplicationAttachmentDownloadPermissionContract().then(() => {
    console.log('enterprise application attachment download permission contract passed');
  });
}
