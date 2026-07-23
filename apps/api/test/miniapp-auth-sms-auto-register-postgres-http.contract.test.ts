import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomInt } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { AuthRepository } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface SmsLogin { token: string; accountId: string; userId: string; surface: 'miniapp'; registration: 'registered' | 'existing' }

async function request<T = unknown>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function sendCode(baseUrl: string, phone: string) {
  const response = await request<{ code: string }>(baseUrl, '/api/v1/miniapp/auth/send-sms-code', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, scene: 'login' }),
  });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body.code;
}

async function login(baseUrl: string, phone: string, code: string) {
  return request<SmsLogin>(baseUrl, '/api/v1/miniapp/auth/login/sms', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, code }),
  });
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const phone = `1${String(Date.now() + randomInt(1, 1000)).slice(-10)}`;
  const expiredPhone = `1${String(Date.now() + randomInt(1001, 2000)).slice(-10)}`;
  const app: INestApplication = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const authRepository = app.get(AuthRepository);

  try {
    const firstCode = await sendCode(baseUrl, phone);
    const first = await login(baseUrl, phone, firstCode);
    assert.equal(first.status, 201, JSON.stringify(first.body));
    assert.equal(first.body.registration, 'registered');
    assert.ok(first.body.token);
    assert.equal(first.body.surface, 'miniapp');

    const account = await prisma.authAccount.findUniqueOrThrow({ where: { id: first.body.accountId } });
    assert.equal(account.phone, phone);
    assert.equal(account.passwordHash, '');
    assert.equal(account.passwordSalt, '');
    assert.equal(account.userId, first.body.userId);

    const existing = await login(baseUrl, phone, await sendCode(baseUrl, phone));
    assert.equal(existing.status, 201, JSON.stringify(existing.body));
    assert.equal(existing.body.registration, 'existing');
    assert.equal(existing.body.accountId, first.body.accountId);
    assert.equal(existing.body.userId, first.body.userId);

    const concurrentCode = await sendCode(baseUrl, phone);
    const concurrent = await Promise.all([login(baseUrl, phone, concurrentCode), login(baseUrl, phone, concurrentCode)]);
    assert.deepEqual(concurrent.map((response) => response.status).sort(), [201, 400]);
    assert.equal((await prisma.authAccount.count({ where: { surface: 'miniapp', phone } })), 1);

    const invalid = await login(baseUrl, phone, '000000');
    assert.equal(invalid.status, 400);
    await authRepository.saveVerificationCode({ id: `expired-${phone}`, surface: 'miniapp', scene: 'login', phone: expiredPhone, code: '123456', createdAt: new Date(Date.now() - 600_000).toISOString(), expiresAt: new Date(Date.now() - 300_000).toISOString() });
    assert.equal((await login(baseUrl, expiredPhone, '123456')).status, 400);

    assert.equal((await request(baseUrl, '/api/v1/miniapp/profile/address')).status, 401);
    const scoped = await request(baseUrl, '/api/v1/miniapp/profile/address', { headers: { authorization: `Bearer ${first.body.token}` } });
    assert.equal(scoped.status, 200, JSON.stringify(scoped.body));
    const persistedSession = await prisma.authSession.findUniqueOrThrow({ where: { token: first.body.token } });
    assert.equal(persistedSession.userId, first.body.userId);
  } finally {
    const accounts = await prisma.authAccount.findMany({ where: { accountKey: `miniapp-sms-${phone}` }, select: { id: true } });
    await prisma.authSession.deleteMany({ where: { accountId: { in: accounts.map((account) => account.id) } } });
    await prisma.authAccount.deleteMany({ where: { accountKey: `miniapp-sms-${phone}` } });
    await app.close();
  }
}

void main().then(() => console.log('miniapp SMS auto-register PostgreSQL HTTP contract passed'));
