import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';

interface EnterpriseAuthSession {
  token: string;
  accountId: string;
  companyId: string;
  roles: EnterpriseRoleCode[];
  permissions: EnterprisePermissionCode[];
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);

  return { status: response.status, body: await response.json() as T };
}

function assertEnterpriseSession(session: EnterpriseAuthSession) {
  assert.ok(session.token);
  assert.ok(session.accountId);
  assert.ok(session.companyId);
  assert.deepEqual(session.roles, [EnterpriseRoleCode.Admin]);
  assert.equal(session.permissions.includes(EnterprisePermissionCode.JobView), true);
  assert.equal('roleCode' in session, false);
}

async function runEnterpriseAuthRoleCodeHttpContract() {
  const app: INestApplication = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();

  try {
    const password = await requestJson<EnterpriseAuthSession>(baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '13812345678', password: '123456' }),
    });
    assert.equal(password.status, 201);
    assertEnterpriseSession(password.body);

    const code = await requestJson<{ code: string }>(baseUrl, '/api/v1/enterprise/auth/send-sms-code', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '13812345678', scene: 'login' }),
    });
    assert.equal(code.status, 201);

    const sms = await requestJson<EnterpriseAuthSession>(baseUrl, '/api/v1/enterprise/auth/login/sms', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '13812345678', code: code.body.code }),
    });
    assert.equal(sms.status, 201);
    assertEnterpriseSession(sms.body);

    const resetCode = await requestJson<{ code: string }>(baseUrl, '/api/v1/enterprise/auth/send-sms-code', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '13812345678', scene: 'reset' }),
    });
    assert.equal(resetCode.status, 201);

    const reset = await fetch(`${baseUrl}/api/v1/enterprise/auth/reset-password`, {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '13812345678', code: resetCode.body.code, nextPassword: '654321' }),
    });
    assert.equal(reset.status, 201);

    const passwordAfterReset = await requestJson<EnterpriseAuthSession>(baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '13812345678', password: '654321' }),
    });
    assert.equal(passwordAfterReset.status, 201);
    assertEnterpriseSession(passwordAfterReset.body);
  } finally {
    await app.close();
  }
}

void runEnterpriseAuthRoleCodeHttpContract().then(() => {
  console.log('enterprise auth role code http contract passed');
});
