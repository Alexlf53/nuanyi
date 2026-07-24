import 'reflect-metadata';

import assert from 'node:assert/strict';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';

type ApiSuccess<T> = { success: true; data: T };

interface JobCatalogLeaf {
  id: string;
  name: string;
}

interface JobCatalogLevel2 {
  name: string;
  leaves: JobCatalogLeaf[];
}

interface JobCatalogLevel1 {
  name: string;
  categories: JobCatalogLevel2[];
}

interface JobCatalogTree {
  categories: JobCatalogLevel1[];
}

interface JobCatalogLeafSearchResult extends JobCatalogLeaf {
  level1Name: string;
  level2Name: string;
}

async function requestJson<T>(baseUrl: string, path: string) {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, body: await response.json() as T };
}

async function main() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  try {
    const baseUrl = await app.getUrl();
    const tree = await requestJson<ApiSuccess<JobCatalogTree>>(baseUrl, '/api/v1/enterprise/job-catalog/tree');
    assert.equal(tree.status, 200, JSON.stringify(tree.body));
    assert.equal(tree.body.data.categories.length, 28);

    const backend = tree.body.data.categories.find((item) => item.name === '互联网/AI')
      ?.categories.find((item) => item.name === '后端开发');
    assert.ok(backend);
    assert.ok(backend.leaves.some((item) => item.name === 'Java' && item.id));

    const leaves = await requestJson<ApiSuccess<{ items: JobCatalogLeafSearchResult[] }>>(
      baseUrl,
      `/api/v1/enterprise/job-catalog/leaves?keyword=${encodeURIComponent('产品经理')}`,
    );
    assert.equal(leaves.status, 200, JSON.stringify(leaves.body));
    assert.ok(leaves.body.data.items.length > 0);
    assert.ok(leaves.body.data.items.every((item) => item.name.includes('产品经理')));
    assert.ok(leaves.body.data.items.every((item) => item.level1Name && item.level2Name && item.id));
  } finally {
    await app.close();
  }
}

void main().then(() => console.log('enterprise job catalog tree contract passed'));
