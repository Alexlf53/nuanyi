import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: (await response.json()) as T };
}
function headers(token: string) {
  return {
    authorization: `Bearer ${token}`,
    'content-type': 'application/json',
  };
}
async function boot() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}
async function login(
  prisma: PrismaService,
  baseUrl: string,
  userId: string,
  phone: string,
) {
  const password = createPasswordHash('CatalogPass2026');
  await prisma.authAccount.create({
    data: {
      surface: 'miniapp',
      accountKey: userId,
      userId,
      phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
    },
  });
  const response = await request<{ token: string }>(
    baseUrl,
    '/api/v1/miniapp/auth/login/password',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone, password: 'CatalogPass2026' }),
    },
  );
  assert.equal(response.status, 201);
  return response.body.token;
}

async function main() {
  const suffix = randomUUID();
  const userA = `catalog-a-${suffix}`;
  const userB = `catalog-b-${suffix}`;
  const phone = String(Date.now()).slice(-9);
  const runtime = await boot();
  try {
    const tokenA = await login(
      runtime.prisma,
      runtime.baseUrl,
      userA,
      `13${phone}`,
    );
    const tokenB = await login(
      runtime.prisma,
      runtime.baseUrl,
      userB,
      `15${phone}`,
    );
    assert.equal(
      (await request(runtime.baseUrl, '/api/v1/miniapp/job-catalog/tree'))
        .status,
      401,
    );
    const tree = await request<{
      success: true;
      data: {
        categories: Array<{
          name: string;
          categories: Array<{
            name: string;
            leaves: Array<{ id: string; name: string }>;
          }>;
        }>;
      };
    }>(runtime.baseUrl, '/api/v1/miniapp/job-catalog/tree', {
      headers: headers(tokenA),
    });
    assert.equal(tree.status, 200);
    assert.ok(tree.body.data.categories.length >= 28);
    const first = tree.body.data.categories[0]!.categories[0]!.leaves[0]!;
    assert.ok(first.id && first.name);
    const leafRecord = await runtime.prisma.jobCatalogLeaf.findUniqueOrThrow({
      where: { id: first.id },
    });
    assert.equal(leafRecord.name, first.name);
    const leaves = await request<{
      success: true;
      data: {
        items: Array<{ id: string; level1Name: string; level2Name: string }>;
        pagination: { total: number };
      };
    }>(
      runtime.baseUrl,
      `/api/v1/miniapp/job-catalog/leaves?level1Name=${encodeURIComponent(leafRecord.level1Name)}&level2Name=${encodeURIComponent(leafRecord.level2Name)}&page=1&pageSize=1`,
      { headers: headers(tokenA) },
    );
    assert.equal(leaves.status, 200);
    assert.equal(leaves.body.data.items.length, 1);
    assert.ok(leaves.body.data.pagination.total > 1);
    assert.equal(leaves.body.data.items[0]!.level1Name, leafRecord.level1Name);
    assert.equal(leaves.body.data.items[0]!.level2Name, leafRecord.level2Name);
    const secondPage = await request<{
      success: true;
      data: { items: Array<{ id: string }>; pagination: { total: number } };
    }>(
      runtime.baseUrl,
      `/api/v1/miniapp/job-catalog/leaves?level1Name=${encodeURIComponent(leafRecord.level1Name)}&level2Name=${encodeURIComponent(leafRecord.level2Name)}&page=2&pageSize=1`,
      { headers: headers(tokenA) },
    );
    assert.equal(secondPage.status, 200);
    assert.equal(
      secondPage.body.data.pagination.total,
      leaves.body.data.pagination.total,
    );
    assert.notEqual(
      secondPage.body.data.items[0]!.id,
      leaves.body.data.items[0]!.id,
    );
    const excluded = await request<{
      success: true;
      data: { items: Array<{ id: string }> };
    }>(
      runtime.baseUrl,
      `/api/v1/miniapp/job-catalog/leaves?level1Name=${encodeURIComponent(leafRecord.level1Name)}&level2Name=${encodeURIComponent('__missing__')}`,
      { headers: headers(tokenA) },
    );
    assert.equal(excluded.status, 200);
    assert.equal(excluded.body.data.items.length, 0);
    const province =
      await runtime.prisma.administrativeDivision.findFirstOrThrow({
        where: { level: 1, isActive: true },
      });
    const city = await runtime.prisma.administrativeDivision.findFirstOrThrow({
      where: { level: 2, parentCode: province.code, isActive: true },
    });
    const payload = {
      jobCatalogLeafId: first.id,
      provinceCode: province.code,
      provinceName: province.name,
      cityCode: city.code,
      cityName: city.name,
      salaryMin: 4000,
      salaryMax: 6000,
      industries: ['测试'],
    };
    const invalid = await request(
      runtime.baseUrl,
      '/api/v1/miniapp/job-expectations',
      {
        method: 'POST',
        headers: headers(tokenA),
        body: JSON.stringify({ ...payload, jobCatalogLeafId: 'missing-leaf' }),
      },
    );
    assert.equal(invalid.status, 400);
    const created = await request<{
      success: true;
      data: {
        items: Array<{
          expectationId: string;
          jobCatalogLeafId: string;
          jobCatalogLeafName: string;
          jobCatalogPath: string[];
          isCurrent: boolean;
        }>;
      };
    }>(runtime.baseUrl, '/api/v1/miniapp/job-expectations', {
      method: 'POST',
      headers: headers(tokenA),
      body: JSON.stringify(payload),
    });
    assert.equal(created.status, 201);
    const expectation = created.body.data.items[0]!;
    assert.deepEqual(
      {
        id: expectation.jobCatalogLeafId,
        name: expectation.jobCatalogLeafName,
        path: expectation.jobCatalogPath,
      },
      {
        id: first.id,
        name: first.name,
        path: [leafRecord.level1Name, leafRecord.level2Name, leafRecord.name],
      },
    );
    assert.equal(expectation.isCurrent, true);
    const update = await request<{
      success: true;
      data: { items: Array<{ jobCatalogLeafId: string }> };
    }>(
      runtime.baseUrl,
      `/api/v1/miniapp/job-expectations/${expectation.expectationId}`,
      {
        method: 'PUT',
        headers: headers(tokenA),
        body: JSON.stringify(payload),
      },
    );
    assert.equal(update.status, 200);
    const forbidden = await request(
      runtime.baseUrl,
      `/api/v1/miniapp/job-expectations/${expectation.expectationId}`,
      {
        method: 'PUT',
        headers: headers(tokenB),
        body: JSON.stringify(payload),
      },
    );
    assert.equal(forbidden.status, 403);
    const current = await request<{
      success: true;
      data: { items: Array<{ isCurrent: boolean; jobCatalogLeafId: string }> };
    }>(
      runtime.baseUrl,
      `/api/v1/miniapp/job-expectations/${expectation.expectationId}/current`,
      { method: 'PUT', headers: headers(tokenA) },
    );
    assert.equal(current.status, 200);
    assert.equal(current.body.data.items[0]!.jobCatalogLeafId, first.id);
  } finally {
    await runtime.prisma.miniappJobExpectation.deleteMany({
      where: { userId: { in: [userA, userB] } },
    });
    await runtime.prisma.authSession.deleteMany({
      where: { userId: { in: [userA, userB] } },
    });
    await runtime.prisma.authAccount.deleteMany({
      where: { userId: { in: [userA, userB] } },
    });
    await runtime.app.close();
  }
}
void main()
  .then(() =>
    console.log('miniapp full job catalog postgres http contract passed'),
  )
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
