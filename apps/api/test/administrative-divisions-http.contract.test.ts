import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface AdministrativeDivisionDto {
  code: string;
  name: string;
  level: number;
  parentCode?: string;
  sourceVersion?: string;
}

interface ApiSuccess<T> {
  success: true;
  data: T;
}

const databaseUrl = process.env.DATABASE_URL?.trim();

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, body: await response.json() as T };
}

function assertCodesAreSorted(items: AdministrativeDivisionDto[]): void {
  assert.deepEqual(items.map((item) => item.code), [...items.map((item) => item.code)].sort());
}

async function main() {
  assert.ok(databaseUrl, 'DATABASE_URL is required');
  const { app, baseUrl, prisma } = await createApp();

  try {
    const root = await requestJson<ApiSuccess<{ items: AdministrativeDivisionDto[] }>>(baseUrl, '/api/v1/dictionaries/administrative-divisions');
    assert.equal(root.status, 200, JSON.stringify(root.body));
    assert.equal(root.body.data.items.length, 31);
    assert.equal(root.body.data.items.every((item) => item.level === 1 && !item.parentCode), true);
    assertCodesAreSorted(root.body.data.items);
    assert.equal(root.body.data.items.some((item) => 'sourceVersion' in item), false);

    const cities = await requestJson<ApiSuccess<{ items: AdministrativeDivisionDto[] }>>(baseUrl, '/api/v1/dictionaries/administrative-divisions?parentCode=11');
    assert.equal(cities.status, 200, JSON.stringify(cities.body));
    assert.equal(cities.body.data.items.every((item) => item.level === 2 && item.parentCode === '11'), true);
    assertCodesAreSorted(cities.body.data.items);

    const districts = await requestJson<ApiSuccess<{ items: AdministrativeDivisionDto[] }>>(baseUrl, '/api/v1/dictionaries/administrative-divisions?parentCode=1101');
    assert.equal(districts.status, 200, JSON.stringify(districts.body));
    assert.equal(districts.body.data.items.every((item) => item.level === 3 && item.parentCode === '1101'), true);
    assertCodesAreSorted(districts.body.data.items);

    const directCountyCities = await requestJson<ApiSuccess<{ items: AdministrativeDivisionDto[] }>>(baseUrl, '/api/v1/dictionaries/administrative-divisions?parentCode=4419');
    assert.equal(directCountyCities.status, 200, JSON.stringify(directCountyCities.body));
    assert.equal(directCountyCities.body.data.items.some((item) => item.code === '441900003' && item.level === 3), true);

    const districtLeaf = await requestJson<ApiSuccess<{ items: AdministrativeDivisionDto[] }>>(baseUrl, '/api/v1/dictionaries/administrative-divisions?parentCode=110101');
    assert.equal(districtLeaf.status, 200, JSON.stringify(districtLeaf.body));
    assert.deepEqual(districtLeaf.body.data.items, []);

    const directCountyLeaf = await requestJson<ApiSuccess<{ items: AdministrativeDivisionDto[] }>>(baseUrl, '/api/v1/dictionaries/administrative-divisions?parentCode=441900003');
    assert.equal(directCountyLeaf.status, 200, JSON.stringify(directCountyLeaf.body));
    assert.deepEqual(directCountyLeaf.body.data.items, []);

    const invalid = await requestJson(baseUrl, '/api/v1/dictionaries/administrative-divisions?parentCode=11010');
    assert.equal(invalid.status, 400);

    const missing = await requestJson(baseUrl, '/api/v1/dictionaries/administrative-divisions?parentCode=999999');
    assert.equal(missing.status, 404);

    await prisma.administrativeDivision.update({ where: { code: '1101' }, data: { isActive: false } });

    const inactiveChild = await requestJson<ApiSuccess<{ items: AdministrativeDivisionDto[] }>>(baseUrl, '/api/v1/dictionaries/administrative-divisions?parentCode=11');
    assert.equal(inactiveChild.status, 200, JSON.stringify(inactiveChild.body));
    assert.equal(inactiveChild.body.data.items.some((item) => item.code === '1101'), false);

    const inactiveParent = await requestJson(baseUrl, '/api/v1/dictionaries/administrative-divisions?parentCode=1101');
    assert.equal(inactiveParent.status, 404);
  } finally {
    await prisma.administrativeDivision.update({ where: { code: '1101' }, data: { isActive: true } });
    await app.close();
  }
}

void main().then(() => console.info('administrative division HTTP contract passed'));
