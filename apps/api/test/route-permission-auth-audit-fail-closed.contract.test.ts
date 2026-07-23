import assert from 'node:assert/strict';
import { UnauthorizedException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { AuthorizationPolicyService } from '../src/modules/foundation/auth/authorization-policy';
import { RoutePermissionGuard } from '../src/modules/foundation/auth/route-permission.guard';
import { SessionAdapterPort } from '../src/modules/foundation/auth/session-adapter';
import { AuditLogWriterPort } from '../src/modules/foundation/audit-log/audit-log-writer';

const invalidSessionAdapter: SessionAdapterPort = {
  resolveAdmin: () => null,
  resolveEnterprise: () => null,
  resolveMiniapp: () => null,
  async resolveAdminAsync() { return null; },
  async resolveEnterpriseAsync() { return null; },
  async resolveMiniappAsync() { return null; },
};

function context(headers: Record<string, string>) {
  return {
    getHandler: () => 'handler', getClass: () => 'controller',
    switchToHttp: () => ({ getRequest: () => ({ headers }) }),
  } as any;
}

async function main() {
  const reflector = { getAllAndOverride: () => 'miniapp.jobExpectations.list' } as unknown as Reflector;
  let writes = 0;
  const failingWriter = { async write() { writes += 1; throw new Error('audit unavailable'); } } as unknown as AuditLogWriterPort;
  const guard = new RoutePermissionGuard(reflector, new AuthorizationPolicyService(), invalidSessionAdapter, failingWriter);

  await assert.rejects(() => guard.canActivate(context({ authorization: 'Bearer unknown' })), (error) => {
    assert.equal(error instanceof UnauthorizedException, true);
    assert.equal(JSON.stringify((error as UnauthorizedException).getResponse()).includes('AUTH_SESSION_INVALID'), true);
    return true;
  });
  assert.equal(writes, 1, 'unknown bearer should attempt a safe audit write');

  await assert.rejects(() => guard.canActivate(context({})), UnauthorizedException);
  assert.equal(writes, 1, 'ordinary unauthenticated requests must not create invalid-session audits');
}

void main().then(() => console.log('route permission auth audit fail closed contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
