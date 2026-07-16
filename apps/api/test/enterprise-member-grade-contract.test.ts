import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

function headers(companyId?: string) {
  return companyId ? {
    'x-enterprise-session-company-id': companyId,
    'x-enterprise-session-account-id': `enterprise-account-${companyId}`,
  } : { 'x-enterprise-session-account-id': 'enterprise-account-missing-company' };
}

async function request(baseUrl: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}/api/v1/enterprise/member-grade`, init);
  return { status: response.status, body: await response.json() as any };
}

async function main() {
  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  const app: INestApplication = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const key = randomUUID().slice(0, 8);
  const defaultCompanyId = `member-grade-default-${key}`;
  const goldCompanyId = `member-grade-gold-${key}`;

  try {
    assert.equal((await request(baseUrl)).status, 401);
    const missingContext = await request(baseUrl, { headers: headers() });
    assert.notEqual(missingContext.status, 500);
    assert.equal(missingContext.status, 401);

    const defaultTier = await request(baseUrl, { headers: headers(defaultCompanyId) });
    assert.equal(defaultTier.status, 200, JSON.stringify(defaultTier.body));
    assert.deepEqual(defaultTier.body.data, { code: 'normal', name: '普通会员' });

    await prisma.companyMemberProfile.create({
      data: { companyId: goldCompanyId, tierCode: 'gold', tierUpdatedAt: new Date('2026-07-16T00:00:00.000Z') },
    });
    const goldTier = await request(baseUrl, { headers: headers(goldCompanyId) });
    assert.equal(goldTier.status, 200, JSON.stringify(goldTier.body));
    assert.deepEqual(goldTier.body.data, { code: 'gold', name: '黄金会员' });
    assert.equal('changeLogs' in goldTier.body.data, false);
  } finally {
    await app.close();
    if (previousMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
  }
}

void main().then(() => console.log('enterprise member grade contract passed'));
