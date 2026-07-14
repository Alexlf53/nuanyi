import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';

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

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl() };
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

async function main() {
  const phone = `139${String(Date.now()).slice(-8)}`;
  let createdAccountId = '';

  let runtime = await createApp();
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
  } finally {
    await runtime.app.close();
  }

  runtime = await createApp();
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
}

void main().then(() => {
  console.log('admin account minimal contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
