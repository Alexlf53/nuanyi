import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { standardJobCatalogItems, type MiniappJobExpectationDto, type StandardJobCatalogListDto } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiError {
  success?: false;
  error?: { code?: string };
}

interface CurrentExpectation {
  expectationId: string;
  standardJobCode?: string;
  standardJobName?: string;
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const suffix = randomUUID();
  const ownerId = `standard-job-expectation-owner-${suffix}`;
  const otherId = `standard-job-expectation-other-${suffix}`;
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);

  try {
    await assertPublicCatalog(baseUrl);
    const [ownerToken, otherToken] = await Promise.all([
      createSession(prisma, baseUrl, ownerId, suffix),
      createSession(prisma, baseUrl, otherId, `${suffix}-other`),
    ]);
    const headers = (token: string): HeadersInit => ({ authorization: `Bearer ${token}`, 'content-type': 'application/json' });
    const valid = {
      title: '售后客服专员',
      standardJobCode: 'OCC-CS-001',
      standardJobName: '售后客服专员',
      cities: ['杭州市'],
      salaryExpectation: '5000-7000',
      industries: ['互联网/软件/信息技术'],
    };

    const unauthenticated = await request<ApiError>(baseUrl, '/api/v1/miniapp/job-expectations', { method: 'POST', body: JSON.stringify(valid), headers: { 'content-type': 'application/json' } });
    assert.equal(unauthenticated.status, 401);

    const created = await request<ApiSuccess<{ items: MiniappJobExpectationDto[] }>>(baseUrl, '/api/v1/miniapp/job-expectations', { method: 'POST', headers: headers(ownerToken), body: JSON.stringify(valid) });
    assert.equal(created.status, 201, JSON.stringify(created.body));
    const expectationId = created.body.data.items[0]!.expectationId;
    assert.equal(created.body.data.items[0]?.standardJobCode, valid.standardJobCode);
    assert.equal(created.body.data.items[0]?.standardJobName, valid.standardJobName);

    const updated = await request<ApiSuccess<{ items: MiniappJobExpectationDto[] }>>(baseUrl, `/api/v1/miniapp/job-expectations/${expectationId}`, {
      method: 'PUT',
      headers: headers(ownerToken),
      body: JSON.stringify({ ...valid, title: '在线客服专员', standardJobCode: 'OCC-CS-002', standardJobName: '在线客服专员' }),
    });
    assert.equal(updated.status, 200, JSON.stringify(updated.body));
    assert.equal(updated.body.data.items[0]?.standardJobCode, 'OCC-CS-002');
    assert.equal(updated.body.data.items[0]?.standardJobName, '在线客服专员');

    const current = await request<ApiSuccess<CurrentExpectation>>(baseUrl, '/api/v1/miniapp/profile/job-expectation', { headers: headers(ownerToken) });
    assert.equal(current.status, 200, JSON.stringify(current.body));
    assert.equal(current.body.data.standardJobCode, 'OCC-CS-002');
    assert.equal(current.body.data.standardJobName, '在线客服专员');

    for (const invalidBody of [
      { ...valid, standardJobName: undefined },
      { ...valid, standardJobName: '在线客服专员' },
    ]) {
      const invalid = await request<ApiError>(baseUrl, '/api/v1/miniapp/job-expectations', { method: 'POST', headers: headers(ownerToken), body: JSON.stringify(invalidBody) });
      assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
      assert.equal(invalid.body.error?.code, 'MINIAPP_JOB_EXPECTATION_INVALID_INPUT');
    }

    const crossUser = await request<ApiError>(baseUrl, `/api/v1/miniapp/job-expectations/${expectationId}`, { method: 'PUT', headers: headers(otherToken), body: JSON.stringify(valid) });
    assert.equal(crossUser.status, 403);

    await prisma.miniappJobExpectation.create({ data: { userId: ownerId, title: '历史纯标题期望', cities: ['宁波市'], industries: [] } });
    const listed = await request<ApiSuccess<{ items: MiniappJobExpectationDto[] }>>(baseUrl, '/api/v1/miniapp/job-expectations', { headers: headers(ownerToken) });
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    const historical = listed.body.data.items.find((item) => item.title === '历史纯标题期望');
    assert.equal(historical?.standardJobCode, undefined);
    assert.equal(historical?.standardJobName, undefined);
  } finally {
    await prisma.miniappJobExpectation.deleteMany({ where: { userId: { in: [ownerId, otherId] } } });
    await prisma.authAccount.deleteMany({ where: { accountKey: { startsWith: `standard-job-expectation-${suffix}` } } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

async function assertPublicCatalog(baseUrl: string) {
  const full = await request<ApiSuccess<StandardJobCatalogListDto>>(baseUrl, '/api/v1/dictionaries/standard-job-catalog');
  assert.equal(full.status, 200, JSON.stringify(full.body));
  assert.deepEqual(full.body.data.items, standardJobCatalogItems);
  const category = await request<ApiSuccess<StandardJobCatalogListDto>>(baseUrl, `/api/v1/dictionaries/standard-job-catalog?category=${encodeURIComponent('客服')}`);
  assert.equal(category.status, 200, JSON.stringify(category.body));
  assert.equal(category.body.data.items.every((item) => item.category === '客服'), true);
  const keyword = await request<ApiSuccess<StandardJobCatalogListDto>>(baseUrl, `/api/v1/dictionaries/standard-job-catalog?keyword=${encodeURIComponent('售后客服')}`);
  assert.equal(keyword.status, 200, JSON.stringify(keyword.body));
  assert.deepEqual(keyword.body.data.items.map((item) => item.code), ['OCC-CS-001']);
}

async function createSession(prisma: PrismaService, baseUrl: string, userId: string, suffix: string): Promise<string> {
  const password = createPasswordHash('StandardJobExpectation2026');
  const phone = `1${String(Date.now() + Math.floor(Math.random() * 900)).slice(-10)}`;
  await prisma.authAccount.create({ data: { surface: 'miniapp', accountKey: `standard-job-expectation-${suffix}`, phone, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', mustChangePassword: false, userId } });
  const login = await request<{ token: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: 'StandardJobExpectation2026' }) });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return login.body.token;
}

async function request<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

void main().then(() => console.log('miniapp standard job catalog PostgreSQL HTTP contract passed'));
