import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const databaseUrl = process.env.DATABASE_URL?.trim();

async function request(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as any };
}

function headers(accountId?: string, roleCode: PlatformRoleCode = PlatformRoleCode.PlatformAdmin) {
  return accountId ? {
    'content-type': 'application/json',
    'x-admin-session-account-id': accountId,
    'x-admin-session-role-code': roleCode,
  } : undefined;
}

async function seedCertification(prisma: PrismaService, input: {
  userId: string;
  status: string;
  latestUpdatedAt: string;
  name: string;
  certificateNumber: string;
}) {
  await prisma.disabilityCertificationApplication.create({
    data: {
      id: `cert-${input.userId}-${input.status}`,
      auditTaskId: `audit-${input.userId}-${input.status}`,
      auditType: 'disability_certification',
      userId: input.userId,
      applicantName: input.name,
      applicantRealName: input.name,
      disabilityType: '肢体残疾',
      disabilityLevel: '三级',
      certificateNumber: input.certificateNumber,
      certificateNumberMasked: '330106********1234',
      status: input.status,
      submittedAt: new Date('2026-07-16T00:00:00.000Z'),
      reviewedAt: input.status === 'approved' ? new Date('2026-07-16T01:00:00.000Z') : null,
      latestUpdatedAt: new Date(input.latestUpdatedAt),
    },
  });
}

async function main() {
  assert.ok(databaseUrl, 'DATABASE_URL is required');
  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const prisma = app.get(PrismaService);
  const baseUrl = await app.getUrl();
  const key = randomUUID().slice(0, 8);
  const accountId = `disabled-member-admin-${key}`;
  const approvedUserId = `disabled-member-approved-${key}`;
  const hiddenUserId = `disabled-member-hidden-${key}`;

  try {
    await prisma.authAccount.create({ data: {
      id: accountId, surface: 'admin', accountKey: accountId, phone: `139${randomUUID().replace(/\D/g, '').slice(0, 8)}`,
      passwordHash: 'hash', passwordSalt: 'salt', status: 'active', roleCode: PlatformRoleCode.PlatformAdmin,
      mustChangePassword: false, displayName: '会员运营管理员',
    } });
    await seedCertification(prisma, { userId: approvedUserId, status: 'approved', latestUpdatedAt: '2026-07-16T03:00:00.000Z', name: `残疾人会员-${key}`, certificateNumber: `330106${key}01` });
    await seedCertification(prisma, { userId: hiddenUserId, status: 'approved', latestUpdatedAt: '2026-07-15T03:00:00.000Z', name: `隐藏残疾人-${key}`, certificateNumber: `330106${key}02` });
    await seedCertification(prisma, { userId: hiddenUserId, status: 'platform_pending', latestUpdatedAt: '2026-07-16T04:00:00.000Z', name: `隐藏残疾人-${key}`, certificateNumber: `330106${key}02` });
    await prisma.disabledMemberProfile.create({ data: { userId: approvedUserId, tierCode: 'normal', tierUpdatedAt: new Date('2026-07-16T03:00:00.000Z') } });
    await prisma.disabledMemberProfile.create({ data: { userId: hiddenUserId, tierCode: 'normal', tierUpdatedAt: new Date('2026-07-16T04:00:00.000Z') } });

    assert.equal((await request(baseUrl, `/api/v1/admin/disabled-members?keyword=${key}`)).status, 401);
    assert.equal((await request(baseUrl, `/api/v1/admin/disabled-members?keyword=${key}`, { headers: headers(accountId, PlatformRoleCode.ServiceStaff) })).status, 403);
    const listed = await request(baseUrl, `/api/v1/admin/disabled-members?keyword=${key}`, { headers: headers(accountId) });
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    assert.equal(listed.body.data.pagination.totalItems, 1);
    assert.deepEqual(listed.body.data.items[0], {
      userId: approvedUserId, name: `残疾人会员-${key}`, disabilityType: '肢体残疾', disabilityLevel: '三级',
      certificateNumber: `330106${key}01`, currentTier: { code: 'normal', name: '普通' }, latestUpdatedAt: '2026-07-16T03:00:00.000Z',
    });
    const updated = await request(baseUrl, `/api/v1/admin/disabled-members/${approvedUserId}/tier`, { method: 'PATCH', headers: headers(accountId), body: JSON.stringify({ tierCode: 'vip' }) });
    assert.equal(updated.status, 200, JSON.stringify(updated.body));
    const updatedAt = updated.body.data.latestUpdatedAt;
    const logs = await request(baseUrl, `/api/v1/admin/disabled-members/${approvedUserId}/tier-change-logs`, { headers: headers(accountId) });
    assert.equal(logs.body.data.pagination.totalItems, 1);
    assert.equal(logs.body.data.items[0].operatorName, '会员运营管理员');
    assert.equal(logs.body.data.items[0].fromTier.code, 'normal');
    assert.equal(logs.body.data.items[0].toTier.code, 'vip');
    const repeated = await request(baseUrl, `/api/v1/admin/disabled-members/${approvedUserId}/tier`, { method: 'PATCH', headers: headers(accountId), body: JSON.stringify({ tierCode: 'vip' }) });
    assert.equal(repeated.status, 200);
    assert.equal(repeated.body.data.latestUpdatedAt, updatedAt);
    assert.equal((await request(baseUrl, `/api/v1/admin/disabled-members/${approvedUserId}/tier-change-logs`, { headers: headers(accountId) })).body.data.pagination.totalItems, 1);
  } finally {
    await app.close();
    if (previousMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
  }
}

void main().then(() => console.log('admin disabled member contract passed'));
