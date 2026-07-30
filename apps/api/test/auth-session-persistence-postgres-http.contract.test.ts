import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode, PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

type Surface = 'admin' | 'enterprise' | 'miniapp';

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function request(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.text() };
}

async function login(baseUrl: string, surface: Surface, phone: string): Promise<string> {
  const result = await request(baseUrl, `/api/v1/${surface}/auth/login/password`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(surface === 'admin'
      ? { credential: phone, password: 'SessionPass2026' }
      : { phone, password: 'SessionPass2026' }),
  });
  assert.equal(result.status, 201, `${surface} password login`);
  return (JSON.parse(result.body) as { token: string }).token;
}

async function resetPassword(baseUrl: string, surface: Surface, phone: string): Promise<void> {
  const code = await request(baseUrl, `/api/v1/${surface}/auth/send-sms-code`, {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, scene: 'reset' }),
  });
  assert.equal(code.status, 201, `${surface} reset code`);
  const reset = await request(baseUrl, `/api/v1/${surface}/auth/reset-password`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone, code: (JSON.parse(code.body) as { code: string }).code, nextPassword: `Reset${surface}2026` }),
  });
  assert.equal(reset.status, 201, `${surface} password reset`);
}

async function protectedRead(baseUrl: string, surface: Surface, token: string) {
  const path = surface === 'admin'
    ? '/api/v1/admin/workbench/summary'
    : surface === 'enterprise'
      ? '/api/v1/enterprise/workbench/summary'
      : '/api/v1/miniapp/job-expectations';
  return request(baseUrl, path, { headers: { authorization: `Bearer ${token}` } });
}

async function main() {
  const suffix = randomUUID();
  const companyId = `session-persistence-company-${suffix}`;
  const phoneBase = String(Date.now()).slice(-8);
  const phones: Record<Surface, string> = {
    admin: `139${phoneBase}`,
    enterprise: `138${phoneBase}`,
    miniapp: `137${phoneBase}`,
  };
  const accountIds: string[] = [];
  let first: Awaited<ReturnType<typeof createApp>> | undefined;
  let second: Awaited<ReturnType<typeof createApp>> | undefined;

  try {
    first = await createApp();
    const password = createPasswordHash('SessionPass2026');
    const platformRole = await first.prisma.rbacRole.findFirstOrThrow({ where: { surface: 'platform', code: PlatformRoleCode.PlatformAdmin } });
    const enterpriseRole = await first.prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: EnterpriseRoleCode.Admin } });
    const admin = await first.prisma.authAccount.create({ data: { surface: 'admin', accountKey: `session-persistence-admin-${suffix}`, phone: phones.admin, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active' } });
    const adminDenied = await first.prisma.authAccount.create({ data: { surface: 'admin', accountKey: `session-persistence-admin-denied-${suffix}`, phone: `135${phoneBase}`, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active' } });
    const enterprise = await first.prisma.authAccount.create({ data: { surface: 'enterprise', accountKey: `session-persistence-enterprise-${suffix}`, phone: phones.enterprise, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId } });
    const enterpriseDenied = await first.prisma.authAccount.create({ data: { surface: 'enterprise', accountKey: `session-persistence-enterprise-denied-${suffix}`, phone: `136${phoneBase}`, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId } });
    const miniapp = await first.prisma.authAccount.create({ data: { surface: 'miniapp', accountKey: `session-persistence-miniapp-${suffix}`, phone: phones.miniapp, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', userId: `session-persistence-user-${suffix}` } });
    accountIds.push(admin.id, adminDenied.id, enterprise.id, enterpriseDenied.id, miniapp.id);
    await first.prisma.rbacAccountRole.createMany({ data: [
      { accountId: admin.id, roleId: platformRole.id },
      { accountId: enterprise.id, roleId: enterpriseRole.id },
    ] });
    const now = new Date();
    await first.prisma.companyOnboardingAuditTask.create({
      data: {
        id: `session-persistence-onboarding-${suffix}`,
        auditType: 'company_onboarding', companyId, adminMobile: phones.enterprise, companyName: '会话持久化合同企业',
        unifiedSocialCreditCode: `91330100${suffix.replace(/-/g, '').slice(0, 10)}`,
        legalPersonName: '企业负责人', companyNature: '民营企业', industry: '互联网/软件/信息技术', registeredAddress: '杭州市西湖区',
        accessibilityTags: [], recruitmentContactName: '招聘联系人', recruitmentContactMobile: phones.enterprise,
        authStatus: 'approved', status: 'approved', submittedAt: now, reviewedAt: now, latestUpdatedAt: now,
        uniqueKey: `session-persistence-onboarding-${suffix}`,
      },
    });

    const tokens: Record<Surface, string> = {
      admin: await login(first.baseUrl, 'admin', phones.admin),
      enterprise: await login(first.baseUrl, 'enterprise', phones.enterprise),
      miniapp: await login(first.baseUrl, 'miniapp', phones.miniapp),
    };
    const deniedToken = randomUUID();
    await first.prisma.authSession.create({ data: { token: deniedToken, surface: 'enterprise', accountId: enterpriseDenied.id, companyId, mustChangePassword: false } });
    const adminDeniedToken = randomUUID();
    await first.prisma.authSession.create({ data: { token: adminDeniedToken, surface: 'admin', accountId: adminDenied.id, mustChangePassword: false } });

    second = await createApp();
    const invalidAuditCountBefore = await second.prisma.auditLog.count({ where: { module: '认证会话', result: '会话无效' } });
    for (const surface of ['admin', 'enterprise', 'miniapp'] as const) {
      assert.equal((await protectedRead(second.baseUrl, surface, tokens[surface])).status, 200, `${surface} cross-instance bearer read`);
      const forgedHeaders = surface === 'admin'
        ? { 'x-admin-session-account-id': admin.id, 'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin }
        : surface === 'enterprise'
          ? { 'x-enterprise-session-account-id': enterprise.id, 'x-enterprise-session-company-id': companyId, 'x-enterprise-session-role-code': EnterpriseRoleCode.Admin }
          : { 'x-miniapp-session-account-id': miniapp.id, 'x-miniapp-session-user-id': miniapp.userId! };
      const invalidBearer = await request(second.baseUrl, surface === 'admin'
        ? '/api/v1/admin/workbench/summary'
        : surface === 'enterprise'
          ? '/api/v1/enterprise/workbench/summary'
          : '/api/v1/miniapp/job-expectations', {
        headers: { authorization: `Bearer ${randomUUID()}`, ...forgedHeaders },
      });
      assert.equal(invalidBearer.status, 401, `${surface} invalid bearer cannot fall back to identity headers`);
      await resetPassword(first.baseUrl, surface, phones[surface]);
      assert.equal((await protectedRead(second.baseUrl, surface, tokens[surface])).status, 401, `${surface} revoked bearer rejected across instances`);
    }
    const enterpriseHeaderPromotion = await request(second.baseUrl, '/api/v1/enterprise/workbench/summary', {
      headers: {
        authorization: `Bearer ${deniedToken}`,
        'x-enterprise-session-role-code': EnterpriseRoleCode.Admin,
      },
    });
    assert.equal(enterpriseHeaderPromotion.status, 403, 'enterprise roleCode header cannot elevate a valid bearer');
    const adminHeaderPromotion = await request(second.baseUrl, '/api/v1/admin/workbench/summary', {
      headers: {
        authorization: `Bearer ${adminDeniedToken}`,
        'x-admin-session-role-code': PlatformRoleCode.PlatformAdmin,
      },
    });
    assert.equal(adminHeaderPromotion.status, 403, 'admin roleCode header cannot elevate a valid bearer');
    const lifecycleEvents = await second.prisma.auditLog.findMany({
      where: { module: '认证会话', operatorName: { in: accountIds } },
      select: { action: true, result: true, operatorName: true, targetObject: true },
    });
    assert.equal(lifecycleEvents.filter((event) => event.action === 'login' && event.result === '成功').length, 3, 'three login creation audits');
    assert.equal(lifecycleEvents.filter((event) => event.action === 'invalidate' && event.result === '成功').length, 3, 'three password reset invalidation audits');
    assert.equal(JSON.stringify(lifecycleEvents).includes('dev-token-'), false, 'audit evidence must not expose session credentials');
    assert.equal((await second.prisma.auditLog.count({ where: { module: '认证会话', result: '会话无效' } })) >= invalidAuditCountBefore + 6, true, 'unknown and reset-invalidated bearers are audited');
  } finally {
    const prisma = first?.prisma ?? second?.prisma;
    if (prisma && accountIds.length > 0) {
      await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
      await prisma.auditLog.deleteMany({ where: { module: '认证会话', operatorName: { in: accountIds } } });
      await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
      await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
      await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId } });
    }
    await second?.app.close();
    await first?.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
  }

  const databaseUrl = process.env.DATABASE_URL;
  try {
    delete process.env.DATABASE_URL;
    const unavailableStore = await NestFactory.create(AppModule, { logger: false });
    unavailableStore.setGlobalPrefix('api/v1');
    await unavailableStore.listen(0, '127.0.0.1');
    try {
      const response = await request(await unavailableStore.getUrl(), '/api/v1/miniapp/job-expectations', {
        headers: { authorization: 'Bearer unavailable-store' },
      });
      assert.equal(response.status, 503, 'missing persistent session store remains a 5xx, not a 401');
      assert.equal(response.body.includes('AUTH_PERSISTENT_SESSION_STORE_UNAVAILABLE'), true);
    } finally {
      await unavailableStore.close();
    }
  } finally {
    if (databaseUrl === undefined) delete process.env.DATABASE_URL;
    else process.env.DATABASE_URL = databaseUrl;
  }
}

void main().then(() => console.log('auth session persistence postgres HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
