import 'reflect-metadata';

import assert from 'node:assert/strict';
import { NestFactory } from '@nestjs/core';
import { companyIndustryOptions, type CompanyIndustryListDto } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

async function main() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  try {
    const response = await fetch(`${await app.getUrl()}/api/v1/dictionaries/company-industries`);
    const body = await response.json() as ApiSuccess<CompanyIndustryListDto>;

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.equal(body.data.items.length, 17);
    assert.deepEqual(
      body.data.items,
      companyIndustryOptions.map((value) => ({ value, label: value })),
    );
    assert.equal(body.data.items.every((item) => Object.keys(item).sort().join(',') === 'label,value'), true);
  } finally {
    await app.close();
  }
}

void main().then(() => console.info('company industry catalog HTTP contract passed'));
