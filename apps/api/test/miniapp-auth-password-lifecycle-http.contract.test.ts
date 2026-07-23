import 'reflect-metadata';

import assert from 'node:assert/strict';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { AuthRepository } from '../src/modules/foundation/auth/auth.repository';

async function request<T = unknown>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  const text = await response.text();
  return { status: response.status, body: (text ? JSON.parse(text) : undefined) as T };
}

async function sendCode(baseUrl: string, phone: string, scene: 'login' | 'reset') {
  const response = await request<{ code: string }>(baseUrl, '/api/v1/miniapp/auth/send-sms-code', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, scene }),
  });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body.code;
}

async function main() {
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const repository = app.get(AuthRepository);
  const phone = '13698765432';

  try {
    const smsCode = await sendCode(baseUrl, phone, 'login');
    const registered = await request<{ token: string; accountId: string; userId: string; registration: string }>(baseUrl, '/api/v1/miniapp/auth/login/sms', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, code: smsCode }),
    });
    assert.equal(registered.status, 201, JSON.stringify(registered.body));
    assert.equal(registered.body.registration, 'registered');

    const weakCode = await sendCode(baseUrl, phone, 'reset');
    const weak = await request(baseUrl, '/api/v1/miniapp/auth/reset-password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, code: weakCode, nextPassword: '12345' }),
    });
    assert.equal(weak.status, 400);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/auth/reset-password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, code: weakCode }),
    })).status, 400);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/auth/reset-password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, code: weakCode, nextPassword: 123456 }),
    })).status, 400);

    const initialPassword = 'InitialPass2026';
    const firstSet = await request(baseUrl, '/api/v1/miniapp/auth/reset-password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, code: weakCode, nextPassword: initialPassword }),
    });
    assert.equal(firstSet.status, 201);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/job-expectations', { headers: { authorization: `Bearer ${registered.body.token}` } })).status, 401);

    const firstLogin = await request<{ token: string; userId: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: initialPassword }),
    });
    assert.equal(firstLogin.status, 201, JSON.stringify(firstLogin.body));
    assert.equal(firstLogin.body.userId, registered.body.userId);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/job-expectations')).status, 401);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/auth/reset-password/current', {
      method: 'POST', headers: { authorization: `Bearer ${firstLogin.body.token}`, 'content-type': 'application/json' }, body: JSON.stringify({ code: '000000', nextPassword: 'CurrentPass2026' }),
    })).status, 400);

    const recoveryPassword = 'RecoveryPass2026';
    const recoveryCode = await sendCode(baseUrl, phone, 'reset');
    const recovery = await request(baseUrl, '/api/v1/miniapp/auth/reset-password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, code: recoveryCode, nextPassword: recoveryPassword }),
    });
    assert.equal(recovery.status, 201);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/auth/reset-password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, code: recoveryCode, nextPassword: recoveryPassword }),
    })).status, 400);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/auth/login/password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: initialPassword }),
    })).status, 400);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/job-expectations', { headers: { authorization: `Bearer ${firstLogin.body.token}` } })).status, 401);

    const recovered = await request<{ token: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: recoveryPassword }),
    });
    assert.equal(recovered.status, 201, JSON.stringify(recovered.body));
    const otherPhone = '13698765431';
    const otherSms = await sendCode(baseUrl, otherPhone, 'login');
    const other = await request<{ token: string; accountId: string }>(baseUrl, '/api/v1/miniapp/auth/login/sms', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: otherPhone, code: otherSms }),
    });
    assert.equal(other.status, 201, JSON.stringify(other.body));
    // Reproduce legacy duplicate userId data without changing the Bearer account binding.
    const accounts = (repository as unknown as { accounts: Map<string, { userId?: string }> }).accounts;
    const sessions = (repository as unknown as { sessions: Map<string, { userId?: string }> }).sessions;
    accounts.get(other.body.accountId)!.userId = registered.body.userId;
    sessions.get(other.body.token)!.userId = registered.body.userId;
    const currentCode = await sendCode(baseUrl, phone, 'reset');
    assert.equal((await request(baseUrl, '/api/v1/miniapp/auth/reset-password/current', {
      method: 'POST', headers: { authorization: `Bearer ${other.body.token}`, 'content-type': 'application/json' }, body: JSON.stringify({ code: currentCode, nextPassword: 'OtherAccountPass2026' }),
    })).status, 400);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/auth/reset-password/current', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ code: currentCode, nextPassword: 'CurrentPass2026' }),
    })).status, 401);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/auth/reset-password/current', {
      method: 'POST', headers: { authorization: `Bearer ${recovered.body.token}`, 'content-type': 'application/json' }, body: JSON.stringify({ code: currentCode, nextPassword: 'CurrentPass2026' }),
    })).status, 201);
    assert.equal((await request(baseUrl, '/api/v1/miniapp/job-expectations', { headers: { authorization: `Bearer ${recovered.body.token}` } })).status, 401);

    await repository.saveVerificationCode({ id: 'expired-miniapp-password', surface: 'miniapp', scene: 'reset', phone, code: '123456', createdAt: new Date(Date.now() - 600_000).toISOString(), expiresAt: new Date(Date.now() - 300_000).toISOString() });
    assert.equal((await request(baseUrl, '/api/v1/miniapp/auth/reset-password', {
      method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, code: '123456', nextPassword: 'ExpiredPass2026' }),
    })).status, 400);
  } finally {
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }
}

void main().then(() => console.log('miniapp auth password lifecycle HTTP contract passed'));
