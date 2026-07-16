import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';

interface ApiSuccess<T> { success: true; data: T }

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  if (!process.env.NUNYI_API_SESSION_SOURCE_MODE) {
    process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  }
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  const companyId = `cr05-company-${Date.now()}`;
  const adminHeaders = {
    'content-type': 'application/json',
    'x-enterprise-session-company-id': companyId,
    'x-enterprise-session-account-id': 'cr05-enterprise-admin',
  };
  const accounts = [
    { name: 'CR05 管理员', roleCode: EnterpriseRoleCode.Admin },
    { name: 'CR05 招聘专员', roleCode: EnterpriseRoleCode.Hr },
    { name: 'CR05 只读观察员', roleCode: EnterpriseRoleCode.Readonly },
  ].map((input, index) => ({ ...input, phone: `1${String(Date.now() + index).slice(-10)}` }));
  let runtime = await createApp();
  let adminToken = '';
  try {
    for (const input of accounts) {
      const created = await requestJson<ApiSuccess<{ id: string }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', {
        method: 'POST',
        headers: adminHeaders,
        body: JSON.stringify(input),
      });
      assert.equal(created.status, 201, JSON.stringify(created.body));
    }

    const listed = await requestJson<ApiSuccess<{ items: Array<{ accountId: string; name: string; phone: string; roleName: string; scopeLabel: string }> }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', { headers: adminHeaders });
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    assert.equal(listed.body.data.items.length, 3);
    assert.deepEqual(listed.body.data.items.map((item) => item.phone), accounts.map((item) => item.phone));
    assert.deepEqual(listed.body.data.items.map((item) => item.roleName), ['企业管理员', '招聘专员', '只读观察员']);

    for (const account of accounts) {
      const login = await requestJson<{ token: string; roles: EnterpriseRoleCode[]; permissions: string[]; mustChangePassword: boolean }>(runtime.baseUrl, '/api/v1/enterprise/auth/login/password', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ phone: account.phone, password: '123456' }),
      });
      assert.equal(login.status, 201);
      assert.deepEqual(login.body.roles, [account.roleCode]);
      assert.equal(login.body.permissions.length > 0, true);
      assert.equal('roleCode' in login.body, false);
      assert.equal(login.body.mustChangePassword, true);
      if (account.roleCode === EnterpriseRoleCode.Admin) {
        adminToken = login.body.token;
      }
    }

    const adminCode = await requestJson<{ code: string }>(runtime.baseUrl, '/api/v1/enterprise/auth/send-sms-code', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: accounts[0].phone, scene: 'reset' }),
    });
    const reset = await fetch(`${runtime.baseUrl}/api/v1/enterprise/auth/reset-password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: accounts[0].phone, code: adminCode.body.code, nextPassword: 'CR05Pass2026' }),
    });
    assert.equal(reset.status, 201);
  } finally {
    await runtime.app.close();
  }

  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  runtime = await createApp();
  try {
    const listedAfterRestart = await requestJson<ApiSuccess<{ items: Array<{ phone: string; roleName: string }> }>>(runtime.baseUrl, '/api/v1/enterprise/accounts', { headers: { authorization: `Bearer ${adminToken}`, 'x-enterprise-session-company-id': companyId } });
    assert.equal(listedAfterRestart.status, 200, JSON.stringify(listedAfterRestart.body));
    assert.deepEqual(listedAfterRestart.body.data.items.map((item) => item.phone), accounts.map((item) => item.phone));
    assert.deepEqual(listedAfterRestart.body.data.items.map((item) => item.roleName), ['企业管理员', '招聘专员', '只读观察员']);

    const oldPassword = await requestJson<unknown>(runtime.baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: accounts[0].phone, password: '123456' }),
    });
    assert.equal(oldPassword.status, 400);
    const newPassword = await requestJson<{ token: string; accountId: string; roles: EnterpriseRoleCode[]; permissions: string[]; mustChangePassword: boolean }>(runtime.baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: accounts[0].phone, password: 'CR05Pass2026' }),
    });
    assert.equal(newPassword.status, 201, JSON.stringify(newPassword.body));
    assert.deepEqual(newPassword.body.roles, [EnterpriseRoleCode.Admin]);
    assert.equal(newPassword.body.permissions.length > 0, true);
    assert.equal('roleCode' in newPassword.body, false);
    assert.equal(newPassword.body.mustChangePassword, false);
    const persistedSession = await requestJson<unknown>(runtime.baseUrl, '/api/v1/enterprise/workbench/summary', {
      headers: { authorization: `Bearer ${newPassword.body.token}`, 'x-enterprise-session-company-id': companyId, 'x-enterprise-session-account-id': newPassword.body.accountId },
    });
    assert.equal(persistedSession.status, 200, JSON.stringify(persistedSession.body));
    assert.ok(adminToken);
  } finally {
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => console.log('enterprise account rbac runtime contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
