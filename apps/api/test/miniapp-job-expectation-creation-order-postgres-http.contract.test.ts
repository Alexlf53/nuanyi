import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface Expectation { expectationId: string; title: string; createdAt: string; isCurrent: boolean }

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const suffix = randomUUID();
  const owner = `expectation-order-owner-${suffix}`;
  const other = `expectation-order-other-${suffix}`;
  const ids = { early: `expectation-order-z-${suffix}`, tieA: `expectation-order-a-${suffix}`, tieB: `expectation-order-b-${suffix}` };
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);

  try {
    const [ownerToken, otherToken] = await Promise.all([createSession(prisma, baseUrl, owner, suffix), createSession(prisma, baseUrl, other, `${suffix}-other`)]);
    const early = new Date('2026-07-01T08:00:00.000Z');
    const tied = new Date('2026-07-02T08:00:00.000Z');
    await prisma.miniappJobExpectation.createMany({
      data: [
        expectation(ids.tieB, owner, '同秒-B', tied, false),
        expectation(ids.early, owner, '较早项', early, true),
        expectation(ids.tieA, owner, '同秒-A', tied, false),
      ],
    });
    const headers = (token: string) => ({ authorization: `Bearer ${token}`, 'content-type': 'application/json' });
    await assertOrder(baseUrl, headers(ownerToken), [ids.early, ids.tieA, ids.tieB], [early, tied, tied]);
    const unauthorized = await request(baseUrl, '/api/v1/miniapp/job-expectations');
    assert.equal(unauthorized.status, 401);
    const otherList = await request<{ data: { items: Expectation[] } }>(baseUrl, '/api/v1/miniapp/job-expectations', { headers: headers(otherToken) });
    assert.equal(otherList.status, 200, JSON.stringify(otherList.body));
    assert.deepEqual(otherList.body.data.items, []);
    const updated = await request<{ data: { items: Expectation[] } }>(baseUrl, `/api/v1/miniapp/job-expectations/${ids.early}`, { method: 'PUT', headers: headers(ownerToken), body: JSON.stringify({ title: '已更新较早项', cities: ['杭州市'] }) });
    assert.equal(updated.status, 200, JSON.stringify(updated.body));
    assert.equal(updated.body.data.items.find((item) => item.expectationId === ids.early)?.title, '已更新较早项');
    await assertOrder(baseUrl, headers(ownerToken), [ids.early, ids.tieA, ids.tieB], [early, tied, tied]);
    const setCurrent = await request<{ data: { items: Expectation[] } }>(baseUrl, `/api/v1/miniapp/job-expectations/${ids.tieB}/current`, { method: 'PUT', headers: headers(ownerToken) });
    assert.equal(setCurrent.status, 200, JSON.stringify(setCurrent.body));
    assert.deepEqual(setCurrent.body.data.items.filter((item) => item.isCurrent).map((item) => item.expectationId), [ids.tieB]);
    await assertOrder(baseUrl, headers(ownerToken), [ids.early, ids.tieA, ids.tieB], [early, tied, tied]);
    const deleted = await request<{ data: { items: Expectation[] } }>(baseUrl, `/api/v1/miniapp/job-expectations/${ids.early}`, { method: 'DELETE', headers: headers(ownerToken) });
    assert.equal(deleted.status, 200, JSON.stringify(deleted.body));
    assert.equal(deleted.body.data.items.some((item) => item.expectationId === ids.early), false);
    await assertOrder(baseUrl, headers(ownerToken), [ids.tieA, ids.tieB], [tied, tied]);
  } finally {
    await prisma.miniappJobExpectation.deleteMany({ where: { userId: { in: [owner, other] } } });
    await prisma.authAccount.deleteMany({ where: { accountKey: { startsWith: 'expectation-order-' } } });
    await app.close();
  }
}

function expectation(id: string, userId: string, title: string, createdAt: Date, isCurrent: boolean) {
  return { id, userId, title, cities: ['杭州市'], salaryExpectation: null, industries: [], isCurrent, createdAt, updatedAt: new Date('2026-07-20T08:00:00.000Z') };
}

async function createSession(prisma: PrismaService, baseUrl: string, userId: string, key: string) {
  const password = createPasswordHash('ExpectationOrder2026');
  const phone = `1${String(Date.now() + Math.floor(Math.random() * 900)).slice(-10)}`;
  await prisma.authAccount.create({ data: { surface: 'miniapp', accountKey: `expectation-order-${key}`, phone, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', mustChangePassword: false, userId } });
  const login = await request<{ token: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: 'ExpectationOrder2026' }) });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return login.body.token;
}

async function assertOrder(baseUrl: string, headers: HeadersInit, ids: string[], times: Date[]) {
  const response = await request<{ data: { items: Expectation[] } }>(baseUrl, '/api/v1/miniapp/job-expectations', { headers });
  assert.equal(response.status, 200, JSON.stringify(response.body));
  assert.deepEqual(response.body.data.items.map((item) => item.expectationId), ids);
  assert.deepEqual(response.body.data.items.map((item) => item.createdAt), times.map((time) => time.toISOString()));
}

async function request<T = unknown>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

void main().then(() => console.log('miniapp job expectation creation order PostgreSQL HTTP contract passed'));
