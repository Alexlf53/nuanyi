import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import type {
  AdminCurrentAuthIdentityDto,
  AdminCurrentPasswordChangeDto,
} from '@nuanyi/shared-kernel';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type ApiSuccess<T> = {
  success: true;
  data: T;
};

type ApiError = {
  success: false;
  error: {
    code: string;
    message: string;
  };
};

type AdminLoginResponse = {
  token: string;
  accountId: string;
  roles: string[];
  permissions: string[];
  mustChangePassword: boolean;
};

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const previousSeed = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const suffix = randomUUID();
  const password = createPasswordHash('AdminCurrentPass2026');
  const role = await prisma.rbacRole.findFirstOrThrow({
    where: { surface: 'platform', code: PlatformRoleCode.PlatformAdmin },
    select: { id: true },
  });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `admin-current-password-${suffix}`,
      phone: `1${String(Date.now()).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      displayName: '平台当前账号',
      mustChangePassword: false,
      roleBindings: {
        create: [{ roleId: role.id }],
      },
    },
  });
  const namelessPassword = createPasswordHash('AdminNamelessPass2026');
  const namelessAccount = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `admin-current-password-nameless-${suffix}`,
      phone: `1${String(Date.now() + 1).slice(-10)}`,
      passwordHash: namelessPassword.passwordHash,
      passwordSalt: namelessPassword.passwordSalt,
      status: 'active',
      displayName: null,
      mustChangePassword: false,
      roleBindings: {
        create: [{ roleId: role.id }],
      },
    },
  });

  try {
    const login = await request<AdminLoginResponse>(baseUrl, '/api/v1/admin/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ credential: account.phone, password: 'AdminCurrentPass2026' }),
    });
    assert.equal(login.status, 201, JSON.stringify(login.body));

    const missingBearer = await request<ApiError>(baseUrl, '/api/v1/admin/auth/me');
    assert.equal(missingBearer.status, 401, JSON.stringify(missingBearer.body));

    const currentIdentity = await request<ApiSuccess<AdminCurrentAuthIdentityDto>>(
      baseUrl,
      '/api/v1/admin/auth/me',
      { headers: { authorization: `Bearer ${login.body.token}` } },
    );
    assert.equal(currentIdentity.status, 200, JSON.stringify(currentIdentity.body));
    assert.deepEqual(currentIdentity.body.data, {
      accountId: account.id,
      accountName: '平台当前账号',
      roles: login.body.roles,
      permissions: login.body.permissions,
      mustChangePassword: false,
    });

    const namelessLogin = await request<AdminLoginResponse>(baseUrl, '/api/v1/admin/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ credential: namelessAccount.phone, password: 'AdminNamelessPass2026' }),
    });
    assert.equal(namelessLogin.status, 201, JSON.stringify(namelessLogin.body));

    const namelessCurrentIdentity = await request<ApiError>(baseUrl, '/api/v1/admin/auth/me', {
      headers: { authorization: `Bearer ${namelessLogin.body.token}` },
    });
    assert.equal(namelessCurrentIdentity.status, 401, JSON.stringify(namelessCurrentIdentity.body));

    const wrongCurrentPassword = await request<ApiError>(
      baseUrl,
      '/api/v1/admin/auth/change-password/current',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${login.body.token}` },
        body: JSON.stringify({
          currentPassword: 'WrongCurrentPass2026',
          newPassword: 'AdminNewPass2026',
        } satisfies AdminCurrentPasswordChangeDto),
      },
    );
    assert.equal(wrongCurrentPassword.status, 400, JSON.stringify(wrongCurrentPassword.body));

    const changed = await request<ApiSuccess<{ changed: true }>>(
      baseUrl,
      '/api/v1/admin/auth/change-password/current',
      {
        method: 'POST',
        headers: { 'content-type': 'application/json', authorization: `Bearer ${login.body.token}` },
        body: JSON.stringify({
          currentPassword: 'AdminCurrentPass2026',
          newPassword: 'AdminNewPass2026',
        } satisfies AdminCurrentPasswordChangeDto),
      },
    );
    assert.equal(changed.status, 201, JSON.stringify(changed.body));
    assert.deepEqual(changed.body.data, { changed: true });

    const oldPasswordLogin = await request<ApiError>(baseUrl, '/api/v1/admin/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ credential: account.phone, password: 'AdminCurrentPass2026' }),
    });
    assert.equal(oldPasswordLogin.status, 400, JSON.stringify(oldPasswordLogin.body));

    const newPasswordLogin = await request<AdminLoginResponse>(baseUrl, '/api/v1/admin/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ credential: account.phone, password: 'AdminNewPass2026' }),
    });
    assert.equal(newPasswordLogin.status, 201, JSON.stringify(newPasswordLogin.body));

    const oldBearerAfterChange = await request<ApiError>(baseUrl, '/api/v1/admin/auth/me', {
      headers: { authorization: `Bearer ${login.body.token}` },
    });
    assert.equal(oldBearerAfterChange.status, 401, JSON.stringify(oldBearerAfterChange.body));

    const readback = await request<ApiSuccess<AdminCurrentAuthIdentityDto>>(
      baseUrl,
      '/api/v1/admin/auth/me',
      { headers: { authorization: `Bearer ${newPasswordLogin.body.token}` } },
    );
    assert.equal(readback.status, 200, JSON.stringify(readback.body));
    assert.equal(readback.body.data.accountId, account.id);
    assert.equal(readback.body.data.accountName, '平台当前账号');
  } finally {
    await prisma.authSession.deleteMany({ where: { accountId: namelessAccount.id } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: namelessAccount.id } });
    await prisma.authAccount.deleteMany({ where: { id: namelessAccount.id } });
    await prisma.authSession.deleteMany({ where: { accountId: account.id } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: account.id } });
    await prisma.authAccount.deleteMany({ where: { id: account.id } });
    await app.close();
    if (previousMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
    if (previousSeed === undefined) delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
    else process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = previousSeed;
  }
}

void main().then(() => console.log('admin current account password PostgreSQL HTTP contract passed'));
