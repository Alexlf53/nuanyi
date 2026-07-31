import 'reflect-metadata';

import assert from 'node:assert/strict';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface MemberTierOptionDto {
  code: string;
  name: string;
  sortOrder: number;
  enabled: boolean;
}

interface MemberTierOptionsResponseDto {
  companyMemberTiers: MemberTierOptionDto[];
  disabledMemberTiers: MemberTierOptionDto[];
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl() };
}

async function runMemberTierOptionsContract() {
  const { app, baseUrl } = await createApp();

  try {
    const response = await fetch(`${baseUrl}/api/v1/admin/member-tiers`);
    const body = await response.json() as ApiSuccess<MemberTierOptionsResponseDto>;

    assert.equal(response.status, 200);
    assert.equal(body.success, true);
    assert.deepEqual(body.data, {
      companyMemberTiers: [
        { code: 'normal', name: '普通会员', sortOrder: 1, enabled: true },
        { code: 'gold', name: '黄金会员', sortOrder: 2, enabled: true },
        { code: 'diamond', name: '钻石会员', sortOrder: 3, enabled: true },
        { code: 'super', name: '超级会员', sortOrder: 4, enabled: true },
      ],
      disabledMemberTiers: [
        { code: 'normal', name: '普通', sortOrder: 1, enabled: true },
        { code: 'vip', name: 'vip', sortOrder: 2, enabled: true },
        { code: 'svip', name: 'svip', sortOrder: 3, enabled: true },
      ],
    });
  } finally {
    await app.close();
  }
}

runMemberTierOptionsContract()
  .then(() => {
    console.log('member tier options contract passed');
  })
  .catch((error: unknown) => {
    console.error(error);
    process.exitCode = 1;
  });
