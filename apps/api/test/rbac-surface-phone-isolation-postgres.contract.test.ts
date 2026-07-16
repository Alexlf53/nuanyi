import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import {
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  PlatformPermissionCode,
  PlatformRoleCode,
} from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { SESSION_ADAPTER } from '../src/modules/foundation/auth/session-adapter';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiErrorBody {
  success?: false;
  error?: {
    code?: string;
    message?: string | string[];
  };
  message?: string | string[];
  statusCode?: number;
}

interface SessionAdapterLike {
  resolveAdminAsync(headers: { authorization: string }): Promise<{
    accountId: string;
    roles: PlatformRoleCode[];
    permissions: PlatformPermissionCode[];
  } | null>;
  resolveEnterpriseAsync(headers: { authorization: string; companyId: string }): Promise<{
    accountId: string;
    companyId: string;
    roles: EnterpriseRoleCode[];
    permissions: EnterprisePermissionCode[];
  } | null>;
  resolveMiniappAsync(headers: { authorization: string }): Promise<{
    userId: string;
    requestContext: {
      source: string;
      actor: {
        actorId: string;
        actorType: string;
        userId?: string;
      };
    };
  } | null>;
}

async function createApp(
  mode: 'header' | 'real',
): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function adminHeaders(): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-admin-session-account-id': 'surface-phone-admin-root',
    'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
  };
}

function enterpriseHeaders(companyId: string): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-enterprise-session-company-id': companyId,
    'x-enterprise-session-account-id': `surface-phone-enterprise-root-${companyId}`,
    'x-enterprise-session-role-code': EnterpriseRoleCode.Admin,
  };
}

async function main() {
  const phone = `1${String(Date.now()).slice(-10)}`;
  const companyA = `surface-phone-company-a-${Date.now()}`;
  const companyB = `surface-phone-company-b-${Date.now()}`;
  const miniappUserId = `surface-phone-user-${Date.now()}`;
  const enterpriseTokenA = `surface-phone-enterprise-a-${randomUUID()}`;
  const enterpriseTokenB = `surface-phone-enterprise-b-${randomUUID()}`;

  let adminAccountId = '';
  let adminToken = '';
  let enterpriseAccountIdA = '';
  let enterpriseAccountIdB = '';
  let miniappToken = '';

  const bootstrap = await createApp('header');
  try {
    const createdAdmin = await requestJson<ApiSuccess<{ accountId: string }>>(
      bootstrap.baseUrl,
      '/api/v1/admin/settings/accounts',
      {
        method: 'POST',
        headers: adminHeaders(),
        body: JSON.stringify({ name: '同手机号平台账号', phone, roleId: PlatformRoleCode.PlatformAdmin }),
      },
    );
    assert.equal(createdAdmin.status, 201, JSON.stringify(createdAdmin.body));
    adminAccountId = createdAdmin.body.data.accountId;

    const createdEnterpriseA = await requestJson<ApiSuccess<{ id: string }>>(
      bootstrap.baseUrl,
      '/api/v1/enterprise/accounts',
      {
        method: 'POST',
        headers: enterpriseHeaders(companyA),
        body: JSON.stringify({ name: '同手机号企业账号A', phone, roleCode: EnterpriseRoleCode.Admin }),
      },
    );
    assert.equal(createdEnterpriseA.status, 201, JSON.stringify(createdEnterpriseA.body));
    enterpriseAccountIdA = createdEnterpriseA.body.data.id;

    const createdEnterpriseB = await requestJson<ApiSuccess<{ id: string }>>(
      bootstrap.baseUrl,
      '/api/v1/enterprise/accounts',
      {
        method: 'POST',
        headers: enterpriseHeaders(companyB),
        body: JSON.stringify({ name: '同手机号企业账号B', phone, roleCode: EnterpriseRoleCode.Admin }),
      },
    );
    assert.equal(createdEnterpriseB.status, 201, JSON.stringify(createdEnterpriseB.body));
    enterpriseAccountIdB = createdEnterpriseB.body.data.id;

    const miniappPassword = createPasswordHash('123456');
    const createdMiniapp = await bootstrap.prisma.authAccount.create({
      data: {
        surface: 'miniapp',
        accountKey: `miniapp-${miniappUserId}`,
        phone,
        passwordHash: miniappPassword.passwordHash,
        passwordSalt: miniappPassword.passwordSalt,
        status: 'active',
        userId: miniappUserId,
        displayName: '同手机号小程序账号',
      },
      select: {
        id: true,
      },
    });

    const adminLogin = await requestJson<{
      token: string;
      accountId: string;
      roles: PlatformRoleCode[];
      permissions: string[];
      userId?: string;
      companyId?: string;
    }>(bootstrap.baseUrl, '/api/v1/admin/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ credential: phone, password: '123456' }),
    });
    assert.equal(adminLogin.status, 201, JSON.stringify(adminLogin.body));
    adminToken = adminLogin.body.token;
    assert.equal(adminLogin.body.accountId, adminAccountId);
    assert.deepEqual(adminLogin.body.roles, [PlatformRoleCode.PlatformAdmin]);
    assert.equal(adminLogin.body.permissions.length > 0, true);
    assert.equal('roleCode' in adminLogin.body, false);
    assert.equal(adminLogin.body.userId, undefined);
    assert.equal(adminLogin.body.companyId, undefined);

    const miniappLogin = await requestJson<{
      token: string;
      accountId: string;
      userId: string;
      companyId?: string;
    }>(bootstrap.baseUrl, '/api/v1/miniapp/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone, password: '123456' }),
    });
    assert.equal(miniappLogin.status, 201, JSON.stringify(miniappLogin.body));
    miniappToken = miniappLogin.body.token;
    assert.equal(miniappLogin.body.accountId, createdMiniapp.id);
    assert.equal(miniappLogin.body.userId, miniappUserId);
    assert.equal(miniappLogin.body.companyId, undefined);
    assert.equal('roleCode' in miniappLogin.body, false);

    await bootstrap.prisma.authSession.upsert({
      where: { token: enterpriseTokenA },
      create: {
        token: enterpriseTokenA,
        surface: 'enterprise',
        accountId: enterpriseAccountIdA,
        companyId: companyA,
        roleCode: EnterpriseRoleCode.Admin,
        mustChangePassword: true,
      },
      update: {
        accountId: enterpriseAccountIdA,
        companyId: companyA,
        roleCode: EnterpriseRoleCode.Admin,
        mustChangePassword: true,
      },
    });
    await bootstrap.prisma.authSession.upsert({
      where: { token: enterpriseTokenB },
      create: {
        token: enterpriseTokenB,
        surface: 'enterprise',
        accountId: enterpriseAccountIdB,
        companyId: companyB,
        roleCode: EnterpriseRoleCode.Admin,
        mustChangePassword: true,
      },
      update: {
        accountId: enterpriseAccountIdB,
        companyId: companyB,
        roleCode: EnterpriseRoleCode.Admin,
        mustChangePassword: true,
      },
    });
  } finally {
    await bootstrap.app.close();
  }

  const runtime = await createApp('real');
  try {
    const adapter = runtime.app.get(SESSION_ADAPTER) as SessionAdapterLike;

    const adminSession = await adapter.resolveAdminAsync({ authorization: `Bearer ${adminToken}` });
    assert.ok(adminSession);
    assert.equal(adminSession.accountId, adminAccountId);
    assert.deepEqual(adminSession.roles, [PlatformRoleCode.PlatformAdmin]);
    assert.equal(adminSession.permissions.includes(PlatformPermissionCode.AccountWrite), true);

    const enterpriseSessionA = await adapter.resolveEnterpriseAsync({
      authorization: `Bearer ${enterpriseTokenA}`,
      companyId: companyA,
    });
    assert.ok(enterpriseSessionA);
    assert.equal(enterpriseSessionA.accountId, enterpriseAccountIdA);
    assert.equal(enterpriseSessionA.companyId, companyA);
    assert.deepEqual(enterpriseSessionA.roles, [EnterpriseRoleCode.Admin]);
    assert.equal(enterpriseSessionA.permissions.includes(EnterprisePermissionCode.RbacManage), true);

    const enterpriseSessionAWrongCompany = await adapter.resolveEnterpriseAsync({
      authorization: `Bearer ${enterpriseTokenA}`,
      companyId: companyB,
    });
    assert.equal(enterpriseSessionAWrongCompany, null);

    const enterpriseSessionB = await adapter.resolveEnterpriseAsync({
      authorization: `Bearer ${enterpriseTokenB}`,
      companyId: companyB,
    });
    assert.ok(enterpriseSessionB);
    assert.equal(enterpriseSessionB.accountId, enterpriseAccountIdB);
    assert.equal(enterpriseSessionB.companyId, companyB);

    const miniappSession = await adapter.resolveMiniappAsync({ authorization: `Bearer ${miniappToken}` });
    assert.ok(miniappSession);
    assert.equal(miniappSession.userId, miniappUserId);
    assert.equal(miniappSession.requestContext.source, 'miniapp');
    assert.equal(miniappSession.requestContext.actor.userId, miniappUserId);
    assert.equal(miniappSession.requestContext.actor.actorType, 'miniapp_user');

    const enterpriseAllowed = await requestJson<ApiSuccess<{ items: Array<{ accountId: string }> }>>(
      runtime.baseUrl,
      '/api/v1/enterprise/accounts',
      {
        headers: {
          authorization: `Bearer ${enterpriseTokenA}`,
          'x-enterprise-session-company-id': companyA,
          'x-enterprise-session-account-id': enterpriseAccountIdA,
        },
      },
    );
    assert.equal(enterpriseAllowed.status, 200, JSON.stringify(enterpriseAllowed.body));
    assert.equal(
      enterpriseAllowed.body.data.items.some((item) => item.accountId === enterpriseAccountIdA),
      true,
    );

    const enterpriseWrongCompany = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      '/api/v1/enterprise/accounts',
      {
        headers: {
          authorization: `Bearer ${enterpriseTokenA}`,
          'x-enterprise-session-company-id': companyB,
          'x-enterprise-session-account-id': enterpriseAccountIdA,
        },
      },
    );
    assert.equal(enterpriseWrongCompany.status, 401, JSON.stringify(enterpriseWrongCompany.body));
    assert.equal(enterpriseWrongCompany.body.error?.code, 'AUTH_REQUEST_CONTEXT_REQUIRED');

    const adminAsMiniapp = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      '/api/v1/miniapp/resume/current',
      {
        headers: {
          authorization: `Bearer ${adminToken}`,
          'x-miniapp-session-user-id': miniappUserId,
        },
      },
    );
    assert.equal(adminAsMiniapp.status, 401, JSON.stringify(adminAsMiniapp.body));
    assert.equal(adminAsMiniapp.body.error?.code, 'AUTH_REQUEST_CONTEXT_REQUIRED');

    const miniappAsAdmin = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      '/api/v1/admin/settings/accounts',
      {
        headers: {
          authorization: `Bearer ${miniappToken}`,
          'x-admin-session-account-id': adminAccountId,
        },
      },
    );
    assert.equal(miniappAsAdmin.status, 401, JSON.stringify(miniappAsAdmin.body));
    assert.equal(miniappAsAdmin.body.error?.code, 'AUTH_REQUEST_CONTEXT_REQUIRED');

    const miniappSelf = await requestJson<ApiSuccess<{ userId: string }>>(
      runtime.baseUrl,
      '/api/v1/miniapp/resume/current',
      {
        headers: {
          authorization: `Bearer ${miniappToken}`,
          'x-miniapp-session-user-id': 'wrong-user-id',
        },
      },
    );
    assert.equal(miniappSelf.status, 200, JSON.stringify(miniappSelf.body));
    assert.equal(miniappSelf.body.data.userId, miniappUserId);
  } finally {
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => {
  console.log('rbac surface phone isolation postgres contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
