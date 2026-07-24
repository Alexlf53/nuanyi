import 'reflect-metadata';

import assert from 'node:assert/strict';
import { ServiceUnavailableException, UnauthorizedException } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { EnterpriseSessionService } from '../src/modules/foundation/auth/enterprise-session.service';
import { MiniappSessionService } from '../src/modules/foundation/auth/miniapp-session.service';
import {
  createSessionAdapterForMode,
  resolveSessionSourceMode,
  RuntimeAuthSessionSource,
} from '../src/modules/foundation/auth/session-adapter';
import { AuthRepository } from '../src/modules/foundation/auth/auth.repository';
import { InMemoryRbacPermissionSource } from '../src/modules/foundation/auth/rbac-permission-source';

const SESSION_MODE_ERROR = 'NUNYI_API_SESSION_SOURCE_MODE must be explicitly set to real in production';

async function assertProductionStartupRejected(mode: string | undefined) {
  const previousNodeEnv = process.env.NODE_ENV;
  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  process.env.NODE_ENV = 'production';
  if (mode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  else process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;

  try {
    await assert.rejects(
      () => NestFactory.create(AppModule, { logger: false, abortOnError: false }),
      (error) => {
        assert.equal(error instanceof Error, true);
        assert.match((error as Error).message, new RegExp(SESSION_MODE_ERROR));
        return true;
      },
    );
  } finally {
    if (previousNodeEnv === undefined) delete process.env.NODE_ENV;
    else process.env.NODE_ENV = previousNodeEnv;
    if (previousMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
  }
}

function assertSessionServiceDefaultsFailClosed() {
  const admin = new AdminSessionService();
  const enterprise = new EnterpriseSessionService();
  const miniapp = new MiniappSessionService();

  assert.throws(() => admin.resolve({ accountId: 'admin-default' }), UnauthorizedException);
  assert.throws(() => enterprise.resolve({ accountId: 'enterprise-default', companyId: 'company-default' }), UnauthorizedException);
  assert.throws(() => miniapp.resolve({ userId: 'user-default' }), UnauthorizedException);
}

function assertRealModeRequiresPersistentSessionStore() {
  const source = new RuntimeAuthSessionSource(new AuthRepository(), new InMemoryRbacPermissionSource());
  assert.deepEqual(source.getDiagnostic(), { configured: false, source: 'unconfigured' });
  assert.throws(
    () => createSessionAdapterForMode('real', { NODE_ENV: 'test' }, source).resolveMiniapp({ authorization: 'Bearer unavailable' }),
    (error) => {
      assert.equal(error instanceof ServiceUnavailableException, true);
      assert.equal(JSON.stringify((error as ServiceUnavailableException).getResponse()).includes('AUTH_PERSISTENT_SESSION_STORE_UNAVAILABLE'), true);
      return true;
    },
  );
}

async function main() {
  for (const mode of [undefined, 'auto', 'header']) {
    await assertProductionStartupRejected(mode);
  }

  assert.equal(resolveSessionSourceMode(undefined, {}), 'auto');
  const headerAdapter = createSessionAdapterForMode('header', { NODE_ENV: 'test' });
  assert.notEqual(headerAdapter.resolveAdmin({ accountId: 'admin-header' }), null);
  assertSessionServiceDefaultsFailClosed();
  assertRealModeRequiresPersistentSessionStore();
}

void main().then(() => console.log('session mode fail closed contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
