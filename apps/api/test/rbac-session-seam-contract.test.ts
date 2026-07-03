import assert from 'node:assert/strict';
import { ForbiddenException, UnauthorizedException } from '@nestjs/common';
import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { createAuthHttpException } from '../src/modules/foundation/auth/auth-error-response';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import { readWorkspaceFile } from './support/resume-lead-test-support';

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
  const service = new AdminSessionService();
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

function runMiniappSessionSeamContract() {
  const service = new MiniappSessionService();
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
  const miniappSessionSource = readWorkspaceFile('apps/api/src/modules/foundation/auth/miniapp-session.service.ts');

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
  for (const source of [adminServiceSource, miniappSessionSource]) {
    assert.equal(source.includes('new UnauthorizedException('), false);
    assert.equal(source.includes('new ForbiddenException('), false);
    assert.equal(source.includes('createAuthHttpException'), true);
  }
}

function main() {
  runAuthErrorShapeContract();
  runAdminSessionSeamContract();
  runMiniappSessionSeamContract();
  runSourceBoundaryGuard();
  console.log('rbac session seam contract passed');
}

void main();
