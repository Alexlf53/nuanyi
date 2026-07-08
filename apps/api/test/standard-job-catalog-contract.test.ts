import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface StandardJobCatalogItemDto {
  code: string;
  name: string;
  category: string;
}

interface StandardJobCatalogListDto {
  items: StandardJobCatalogItemDto[];
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function requestJson<T>(baseUrl: string, path: string): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`);
  const body = await response.json() as T;

  return { status: response.status, body };
}

async function runStandardJobCatalogContract() {
  const { app, baseUrl } = await createApp();

  try {
    const listResponse = await requestJson<ApiSuccess<StandardJobCatalogListDto>>(
      baseUrl,
      '/api/v1/enterprise/standard-job-catalog',
    );
    assert.equal(listResponse.status, 200);
    assert.equal(listResponse.body.success, true);
    assert.equal(listResponse.body.data.items.length > 0, true);

    const categories = new Set(listResponse.body.data.items.map((item) => item.category));
    for (const category of [
      '客服',
      '文员',
      '行政',
      '人事',
      '财务',
      '运营',
      '销售',
      '仓储',
      '物流',
      '生产',
      '质检',
      '保洁',
      '餐饮',
      '零售',
      '互联网基础岗位',
    ]) {
      assert.equal(categories.has(category), true, `missing category ${category}`);
    }

    const searchResponse = await requestJson<ApiSuccess<StandardJobCatalogListDto>>(
      baseUrl,
      `/api/v1/enterprise/standard-job-catalog?keyword=${encodeURIComponent('客服')}`,
    );
    assert.equal(searchResponse.status, 200);
    assert.equal(searchResponse.body.success, true);
    assert.equal(searchResponse.body.data.items.length > 0, true);
    assert.equal(
      searchResponse.body.data.items.every(
        (item) => item.name.includes('客服') || item.category.includes('客服'),
      ),
      true,
    );

    const detailResponse = await requestJson<ApiSuccess<StandardJobCatalogItemDto>>(
      baseUrl,
      '/api/v1/enterprise/standard-job-catalog/OCC-CS-001',
    );
    assert.equal(detailResponse.status, 200);
    assert.equal(detailResponse.body.success, true);
    assert.deepEqual(detailResponse.body.data, {
      code: 'OCC-CS-001',
      name: '售后客服专员',
      category: '客服',
    });
  } finally {
    await app.close();
  }
}

runStandardJobCatalogContract();
console.log('standard job catalog contract passed');
