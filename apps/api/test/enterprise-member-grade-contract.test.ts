import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

async function request(baseUrl: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}/api/v1/enterprise/member-grade`, init);
  return { status: response.status, body: await response.json() as any };
}

async function createEnterpriseToken(prisma: PrismaService, baseUrl: string, companyId: string) {
  const password = createPasswordHash('EnterpriseMemberGrade2026');
  const role = await prisma.rbacRole.findFirstOrThrow({
    where: { surface: 'enterprise', code: 'enterprise_admin' },
    select: { id: true },
  });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `enterprise-member-grade-${randomUUID()}`,
      phone: `1${randomUUID().replace(/\D/g, '').slice(0, 10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
      roleBindings: { create: [{ roleId: role.id }] },
    },
  });
  const response = await fetch(`${baseUrl}/api/v1/enterprise/auth/login/password`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: account.phone, password: 'EnterpriseMemberGrade2026' }),
  });
  const body = await response.json() as { token: string };
  assert.equal(response.status, 201, JSON.stringify(body));
  return { accountId: account.id, token: body.token };
}

async function approveCompany(prisma: PrismaService, companyId: string) {
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `enterprise-member-grade-onboarding-${companyId}`,
      auditType: 'company_onboarding',
      companyId,
      adminMobile: '13800138000',
      companyName: '企业会员等级合同企业',
      companyShortName: null,
      unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      legalPersonName: '认证负责人',
      companyNature: 'private',
      industry: 'internet',
      registeredAddress: '杭州市西湖区',
      accessibilityTags: [],
      recruitmentContactName: '认证联系人',
      recruitmentContactMobile: '13800138000',
      companyBenefits: [],
      authStatus: 'approved',
      status: 'approved',
      submittedAt: new Date(),
      reviewedAt: new Date(),
      latestUpdatedAt: new Date(),
      uniqueKey: `enterprise-member-grade-onboarding-${companyId}`,
    },
  });
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const previousSeed = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app: INestApplication = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const key = randomUUID().slice(0, 8);
  const defaultCompanyId = `member-grade-default-${key}`;
  const goldCompanyId = `member-grade-gold-${key}`;
  const superCompanyId = `member-grade-super-${key}`;
  const accountIds: string[] = [];

  try {
    assert.equal((await request(baseUrl)).status, 401);

    const defaultAccount = await createEnterpriseToken(prisma, baseUrl, defaultCompanyId);
    const goldAccount = await createEnterpriseToken(prisma, baseUrl, goldCompanyId);
    const superAccount = await createEnterpriseToken(prisma, baseUrl, superCompanyId);
    accountIds.push(defaultAccount.accountId, goldAccount.accountId, superAccount.accountId);
    await Promise.all([
      approveCompany(prisma, defaultCompanyId),
      approveCompany(prisma, goldCompanyId),
      approveCompany(prisma, superCompanyId),
    ]);

    const defaultTier = await request(baseUrl, { headers: { authorization: `Bearer ${defaultAccount.token}` } });
    assert.equal(defaultTier.status, 200, JSON.stringify(defaultTier.body));
    assert.deepEqual(defaultTier.body.data, { code: 'normal', name: '普通会员' });

    await prisma.companyMemberProfile.create({
      data: { companyId: goldCompanyId, tierCode: 'gold', tierUpdatedAt: new Date('2026-07-16T00:00:00.000Z') },
    });
    const goldTier = await request(baseUrl, { headers: { authorization: `Bearer ${goldAccount.token}` } });
    assert.equal(goldTier.status, 200, JSON.stringify(goldTier.body));
    assert.deepEqual(goldTier.body.data, { code: 'gold', name: '黄金会员' });
    assert.equal('changeLogs' in goldTier.body.data, false);

    await prisma.companyMemberProfile.create({
      data: { companyId: superCompanyId, tierCode: 'super', tierUpdatedAt: new Date('2026-07-16T00:00:00.000Z') },
    });
    const superTier = await request(baseUrl, { headers: { authorization: `Bearer ${superAccount.token}` } });
    assert.equal(superTier.status, 200, JSON.stringify(superTier.body));
    assert.deepEqual(superTier.body.data, { code: 'super', name: '超级会员' });
  } finally {
    await prisma.companyMemberProfile.deleteMany({ where: { companyId: { in: [goldCompanyId, superCompanyId] } } });
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: [defaultCompanyId, goldCompanyId, superCompanyId] } } });
    await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await app.close();
    if (previousMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
    if (previousSeed === undefined) delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
    else process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = previousSeed;
  }
}

void main().then(() => console.log('enterprise member grade contract passed'));
