import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AuthPasswordLoginErrorCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

type Surface = 'admin' | 'enterprise' | 'miniapp';
type ApiError = {
  success: false;
  error: { code: string; message: string };
};

async function request<T>(baseUrl: string, surface: Surface, credential: string, password: string) {
  const response = await fetch(`${baseUrl}/api/v1/${surface}/auth/login/password`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(surface === 'admin' ? { credential, password } : { phone: credential, password }),
  });
  return { status: response.status, body: await response.json() as T };
}

function assertLoginError(result: { status: number; body: ApiError }, code: AuthPasswordLoginErrorCode, message: string) {
  assert.equal(result.status, 400);
  assert.equal(result.body.success, false);
  assert.deepEqual(result.body.error, { code, message });
  for (const forbiddenField of ['token', 'accountId', 'password', 'passwordHash', 'passwordSalt', 'roles', 'permissions']) {
    assert.equal(forbiddenField in result.body, false, `password login error must not include ${forbiddenField}`);
  }
}

async function main() {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  const app: INestApplication = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const suffix = randomUUID();
  const accountIds: string[] = [];
  const password = 'AccountStatePass2026';
  const phoneSuffix = String(Date.now()).slice(-8);

  try {
    for (const [surface, activePrefix, disabledPrefix, missingPrefix] of [
      ['admin', '139', '136', '133'],
      ['enterprise', '138', '135', '132'],
      ['miniapp', '137', '134', '131'],
    ] as const) {
      const activePassword = createPasswordHash(password);
      const active = await prisma.authAccount.create({
        data: {
          surface,
          accountKey: `auth-state-active-${surface}-${suffix}`,
          phone: `${activePrefix}${phoneSuffix}`,
          passwordHash: activePassword.passwordHash,
          passwordSalt: activePassword.passwordSalt,
          status: 'active',
          ...(surface === 'enterprise' ? { companyId: `auth-state-company-${suffix}` } : {}),
          ...(surface === 'miniapp' ? { userId: `auth-state-user-${suffix}` } : {}),
        },
      });
      accountIds.push(active.id);

      const disabledPassword = createPasswordHash(password);
      const disabled = await prisma.authAccount.create({
        data: {
          surface,
          accountKey: `auth-state-disabled-${surface}-${suffix}`,
          phone: `${disabledPrefix}${phoneSuffix}`,
          passwordHash: disabledPassword.passwordHash,
          passwordSalt: disabledPassword.passwordSalt,
          status: 'disabled',
          ...(surface === 'enterprise' ? { companyId: `auth-state-disabled-company-${suffix}` } : {}),
          ...(surface === 'miniapp' ? { userId: `auth-state-disabled-user-${suffix}` } : {}),
        },
      });
      accountIds.push(disabled.id);

      const activeCredential = surface === 'admin' ? active.accountKey : active.phone;
      const disabledCredential = surface === 'admin' ? disabled.accountKey : disabled.phone;
      assertLoginError(
        await request<ApiError>(baseUrl, surface, `${missingPrefix}${phoneSuffix}`, password),
        AuthPasswordLoginErrorCode.AccountNotFound,
        '账号不存在',
      );
      assertLoginError(
        await request<ApiError>(baseUrl, surface, disabledCredential, password),
        AuthPasswordLoginErrorCode.AccountDisabled,
        '账号已停用',
      );
      assertLoginError(
        await request<ApiError>(baseUrl, surface, activeCredential, 'wrong-password'),
        AuthPasswordLoginErrorCode.InvalidPassword,
        '密码错误',
      );

      const success = await request<{ token: string }>(baseUrl, surface, activeCredential, password);
      assert.equal(success.status, 201);
      assert.equal(typeof success.body.token, 'string');
    }
  } finally {
    await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => console.log('auth account state error PostgreSQL HTTP contract passed'));
