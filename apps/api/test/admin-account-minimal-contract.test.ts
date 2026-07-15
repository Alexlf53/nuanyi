import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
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
  } | string;
  message?: string | string[];
  statusCode?: number;
}

interface AdminAccountRoleDto {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  protected: boolean;
}

interface AdminAccountDto {
  accountId: string;
  name: string;
  phone: string;
  status: 'active' | 'disabled';
  roles: AdminAccountRoleDto[];
}

async function createApp(mode: 'header' | 'real' = 'header'): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = mode;
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function adminHeaders(roleCode: PlatformRoleCode = PlatformRoleCode.PlatformAdmin): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-admin-session-account-id': 'admin-account-contract-root',
    'x-admin-session-role-code': roleCode,
  };
}

function assertMessageContains(body: ApiErrorBody, expected: string) {
  assert.equal(JSON.stringify(body).includes(expected), true);
}

function uniquePhone(prefix: '136' | '137' | '138' | '139'): string {
  return `${prefix}${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
}

async function main() {
  const phone = uniquePhone('139');
  const realWriterPhone = uniquePhone('137');
  const realLowPrivilegePhone = uniquePhone('138');
  const writerToken = `admin-account-minimal-writer-${randomUUID()}`;
  const lowPrivilegeToken = `admin-account-minimal-low-${randomUUID()}`;
  let createdAccountId = '';
  let writerAccountId = '';
  let lowPrivilegeAccountId = '';

  let runtime = await createApp('header');
  try {
    const forbiddenList = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      headers: adminHeaders(PlatformRoleCode.ServiceStaff),
    });
    assert.equal(forbiddenList.status, 403, JSON.stringify(forbiddenList.body));

    const created = await requestJson<ApiSuccess<AdminAccountDto>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ name: '平台测试账号', phone, roleId: PlatformRoleCode.ServiceStaff }),
    });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    createdAccountId = created.body.data.accountId;
    assert.equal(created.body.data.status, 'active');
    assert.deepEqual(created.body.data.roles.map((item) => item.roleId), [PlatformRoleCode.ServiceStaff]);

    const listed = await requestJson<ApiSuccess<{ items: AdminAccountDto[] }>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      headers: adminHeaders(),
    });
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    const listedAccount = listed.body.data.items.find((item) => item.accountId === createdAccountId);
    assert.ok(listedAccount);
    assert.equal(listedAccount.status, 'active');
    assert.deepEqual(listedAccount.roles.map((item) => item.roleId), [PlatformRoleCode.ServiceStaff]);

    const duplicate = await requestJson<ApiErrorBody>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ name: '重复手机号账号', phone, roleId: PlatformRoleCode.ServiceStaff }),
    });
    assert.equal(duplicate.status, 409, JSON.stringify(duplicate.body));
    assertMessageContains(duplicate.body, '手机号已存在');

    const disabled = await requestJson<ApiSuccess<AdminAccountDto>>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${createdAccountId}/status`,
      {
        method: 'PATCH',
        headers: adminHeaders(),
        body: JSON.stringify({ status: 'disabled' }),
      },
    );
    assert.equal(disabled.status, 200, JSON.stringify(disabled.body));
    assert.equal(disabled.body.data.status, 'disabled');

    const realWriter = await requestJson<ApiSuccess<AdminAccountDto>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ name: '平台 persisted 管理员', phone: realWriterPhone, roleId: PlatformRoleCode.PlatformAdmin }),
    });
    assert.equal(realWriter.status, 201, JSON.stringify(realWriter.body));
    writerAccountId = realWriter.body.data.accountId;

    const lowPrivilege = await requestJson<ApiSuccess<AdminAccountDto>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      method: 'POST',
      headers: adminHeaders(),
      body: JSON.stringify({ name: '平台 persisted 低权限账号', phone: realLowPrivilegePhone, roleId: PlatformRoleCode.ServiceStaff }),
    });
    assert.equal(lowPrivilege.status, 201, JSON.stringify(lowPrivilege.body));
    lowPrivilegeAccountId = lowPrivilege.body.data.accountId;

    await runtime.prisma.authSession.upsert({
      where: { token: writerToken },
      create: {
        token: writerToken,
        surface: 'admin',
        accountId: writerAccountId,
        roleCode: PlatformRoleCode.PlatformAdmin,
        mustChangePassword: true,
      },
      update: {
        accountId: writerAccountId,
        roleCode: PlatformRoleCode.PlatformAdmin,
        mustChangePassword: true,
      },
    });

    await runtime.prisma.authSession.upsert({
      where: { token: lowPrivilegeToken },
      create: {
        token: lowPrivilegeToken,
        surface: 'admin',
        accountId: lowPrivilegeAccountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
      update: {
        accountId: lowPrivilegeAccountId,
        roleCode: PlatformRoleCode.ServiceStaff,
        mustChangePassword: true,
      },
    });
  } finally {
    await runtime.app.close();
  }

  runtime = await createApp('header');
  try {
    const listedAfterRestart = await requestJson<ApiSuccess<{ items: AdminAccountDto[] }>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      headers: adminHeaders(),
    });
    assert.equal(listedAfterRestart.status, 200, JSON.stringify(listedAfterRestart.body));
    const listedAccount = listedAfterRestart.body.data.items.find((item) => item.accountId === createdAccountId);
    assert.ok(listedAccount);
    assert.equal(listedAccount.status, 'disabled');
    assert.deepEqual(listedAccount.roles.map((item) => item.roleId), [PlatformRoleCode.ServiceStaff]);
  } finally {
    await runtime.app.close();
  }

  runtime = await createApp('real');
  try {
    const listedByPersistedAdmin = await requestJson<ApiSuccess<{ items: AdminAccountDto[] }>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      headers: {
        authorization: `Bearer ${writerToken}`,
        'x-admin-session-account-id': writerAccountId,
      },
    });
    assert.equal(listedByPersistedAdmin.status, 200, JSON.stringify(listedByPersistedAdmin.body));
    assert.equal(listedByPersistedAdmin.body.data.items.some((item) => item.accountId === createdAccountId), true);

    const createdByPersistedAdmin = await requestJson<ApiSuccess<AdminAccountDto>>(runtime.baseUrl, '/api/v1/admin/settings/accounts', {
      method: 'POST',
      headers: {
        'content-type': 'application/json',
        authorization: `Bearer ${writerToken}`,
        'x-admin-session-account-id': writerAccountId,
      },
      body: JSON.stringify({ name: '无 roleCode header 创建账号', phone: uniquePhone('136'), roleId: PlatformRoleCode.ServiceStaff }),
    });
    assert.equal(createdByPersistedAdmin.status, 201, JSON.stringify(createdByPersistedAdmin.body));

    const forgedRoleHeaderDenied = await requestJson<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/admin/settings/accounts/${createdAccountId}/status`,
      {
        method: 'PATCH',
        headers: {
          'content-type': 'application/json',
          authorization: `Bearer ${lowPrivilegeToken}`,
          'x-admin-session-account-id': lowPrivilegeAccountId,
          'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
        },
        body: JSON.stringify({ status: 'active' }),
      },
    );
    assert.equal(forgedRoleHeaderDenied.status, 403, JSON.stringify(forgedRoleHeaderDenied.body));
    assert.equal(forgedRoleHeaderDenied.body.error?.code, 'AUTH_PERMISSION_DENIED');
  } finally {
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => {
  console.log('admin account minimal contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
