import assert from 'node:assert/strict';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import {
  EnterprisePermissionCode,
  PlatformPermissionCode,
} from '@nuanyi/shared-kernel';
import { createAuthHttpException } from '../src/modules/foundation/auth/auth-error-response';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import {
  HeaderSessionAdapter,
  SESSION_ADAPTER,
} from '../src/modules/foundation/auth/session-adapter';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { readWorkspaceFile } from './support/resume-lead-test-support';
import { listTypeScriptFiles, readWorkspaceDirectory } from './support/source-test-support';

function assertNoSensitiveLeak(value: unknown) {
  const text = JSON.stringify(value);

  for (const forbidden of ['token', 'sessionSecret', 'permissionConfig', 'internalRoleMap']) {
    assert.equal(text.includes(forbidden), false, `auth error response must not include ${forbidden}`);
  }
}

function assertAuthErrorShape(error: unknown, expected: {
  exception: typeof UnauthorizedException | typeof ForbiddenException;
  code: string;
  message: string;
}) {
  assert.equal(error instanceof expected.exception, true);
  const response = (error as UnauthorizedException | ForbiddenException).getResponse();

  assert.deepEqual(response, {
    success: false,
    error: {
      code: expected.code,
      message: expected.message,
    },
  });
  assertNoSensitiveLeak(response);
}

function runAuthErrorShapeContract() {
  assertAuthErrorShape(createAuthHttpException(401, 'AUTH_UNAUTHORIZED', '登录状态已失效'), {
    exception: UnauthorizedException,
    code: 'AUTH_UNAUTHORIZED',
    message: '登录状态已失效',
  });
  assertAuthErrorShape(createAuthHttpException(403, 'AUTH_FORBIDDEN', '没有操作权限'), {
    exception: ForbiddenException,
    code: 'AUTH_FORBIDDEN',
    message: '没有操作权限',
  });
}

function runAdminSessionSeamContract() {
  const service = new AdminSessionService(new HeaderSessionAdapter());
  const session = service.resolve({ accountId: 'admin-rbac-1' });

  assert.equal(session.accountId, 'admin-rbac-1');
  assert.equal(session.actor.actorId, 'admin-rbac-1');
  assert.equal(session.actor.actorType, 'platform_admin');
  assert.equal(session.actor.accountId, 'admin-rbac-1');
  assert.equal(session.actor.userId, undefined);
  assert.equal(session.permissions.includes(PlatformPermissionCode.AuditReview), true);
  assert.equal(session.requestContext.actor.actorId, 'admin-rbac-1');
  assert.equal(session.requestContext.source, 'admin');

  service.assertPermission(session, PlatformPermissionCode.AuditReview);
  service.assertReviewerScope(session, 'admin-rbac-1');

  assert.throws(
    () => service.resolve({ accountId: '   ' }),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_ADMIN_SESSION_REQUIRED',
        message: '平台登录状态必填',
      });

      return true;
    },
  );
  assert.throws(
    () => service.assertReviewerScope(session, 'other-admin'),
    (error) => {
      assertAuthErrorShape(error, {
        exception: ForbiddenException,
        code: 'AUTH_REVIEWER_SCOPE_MISMATCH',
        message: '审核人只能使用当前平台账号',
      });

      return true;
    },
  );
}

function runEnterpriseSessionSeamContract() {
  const service = new EnterpriseSessionService(new HeaderSessionAdapter());
  const session = service.resolve({
    companyId: 'company-rbac-1',
    accountId: 'enterprise-rbac-1',
  });

  assert.equal(session.companyId, 'company-rbac-1');
  assert.equal(session.accountId, 'enterprise-rbac-1');
  assert.equal(session.actor.actorType, 'enterprise_account');
  assert.equal(session.actor.companyId, 'company-rbac-1');
  assert.equal(session.actor.accountId, 'enterprise-rbac-1');
  assert.equal(session.permissions.includes(EnterprisePermissionCode.JobView), true);
  assert.equal(session.requestContext.source, 'enterprise');

  service.assertCompanyScope(session, 'company-rbac-1');

  assert.throws(
    () => service.resolve({ companyId: 'company-rbac-1', accountId: '   ' }),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_ENTERPRISE_SESSION_REQUIRED',
        message: '企业登录状态必填',
      });

      return true;
    },
  );
}

function runMiniappSessionSeamContract() {
  const service = new MiniappSessionService(new HeaderSessionAdapter());
  const session = service.resolve({ userId: 'user-rbac-1' });

  assert.equal(session.userId, 'user-rbac-1');
  assert.equal(session.actor.actorId, 'user-rbac-1');
  assert.equal(session.actor.actorType, 'miniapp_user');
  assert.equal(session.actor.userId, 'user-rbac-1');
  assert.equal(session.actor.accountId, undefined);
  assert.equal(session.requestContext.source, 'miniapp');

  assert.throws(
    () => service.resolve({ userId: undefined }),
    (error) => {
      assertAuthErrorShape(error, {
        exception: UnauthorizedException,
        code: 'AUTH_MINIAPP_SESSION_REQUIRED',
        message: '小程序登录状态必填',
      });

      return true;
    },
  );
}

function runSourceBoundaryGuard() {
  const miniappServiceSource = readWorkspaceFile(
    'apps/api/src/modules/apps/miniapp/disability-certification/disability-certification.application-service.ts',
  );
  const authModuleSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/auth.module.ts');
  const adminServiceSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/admin-session.service.ts');
  const enterpriseSessionSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/enterprise-session.service.ts');
  const miniappSessionSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/miniapp-session.service.ts');
  const sessionAdapterSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/session-adapter.ts');

  assert.equal(
    miniappServiceSource.includes('MiniappSessionService'),
    true,
    'Miniapp disability certification service should resolve current user through foundation auth seam',
  );
  assert.equal(
    authModuleSource.includes('MiniappSessionService'),
    true,
    'AuthModule should export miniapp session seam for BFF modules',
  );
  assert.equal(
    authModuleSource.includes('SESSION_ADAPTER'),
    true,
    'AuthModule should register a single session adapter provider for real session replacement',
  );
  assert.equal(
    sessionAdapterSource.includes('HeaderSessionAdapter'),
    true,
    'Foundation auth should keep dev/test header fallback explicit in the adapter seam',
  );
  for (const source of [adminServiceSource, enterpriseSessionSource, miniappSessionSource]) {
    assert.equal(source.includes('new UnauthorizedException('), false);
    assert.equal(source.includes('new ForbiddenException('), false);
    assert.equal(source.includes('createAuthHttpException'), true);
    assert.equal(
      source.includes('SESSION_ADAPTER'),
      true,
      'Session services should resolve current user through the unified session adapter token',
    );
  }
}

function runPermissionMappingGuard() {
  const appFiles = listTypeScriptFiles(readWorkspaceDirectory('apps/api/src/modules/apps'));
  const rawPermissionPattern = /['"`](platform:[a-z_:]+|enterprise\.[a-z.]+)['"`]/;

  for (const file of appFiles) {
    const source = readWorkspaceFile(file);
    assert.equal(
      rawPermissionPattern.test(source),
      false,
      `${file} must use shared-kernel permission enums instead of raw permission strings`,
    );
  }
}

function main() {
  runAuthErrorShapeContract();
  runAdminSessionSeamContract();
  runEnterpriseSessionSeamContract();
  runMiniappSessionSeamContract();
  runSourceBoundaryGuard();
  runPermissionMappingGuard();
  console.log('rbac session seam contract passed');
}

void main();
