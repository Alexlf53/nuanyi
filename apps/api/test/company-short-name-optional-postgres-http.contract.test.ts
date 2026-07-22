import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';

type ApiResponse<T> = { success: boolean; data?: T; error?: { code: string } };

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as ApiResponse<T> };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const companyId = `short-name-${randomUUID()}`;
  let accountId = '';
  try {
    const password = createPasswordHash('123456');
    const account = await prisma.authAccount.create({ data: { surface: 'enterprise', accountKey: `short-name-${randomUUID()}`, phone: `1${String(Date.now()).slice(-10)}`, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId } });
    accountId = account.id;
    const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: 'enterprise_admin', companyId: null } });
    await prisma.rbacAccountRole.create({ data: { accountId, roleId: role.id } });
    const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password: '123456' }) });
    assert.equal(login.status, 201, JSON.stringify(login.body));
    const headers = { authorization: `Bearer ${login.body.data?.token ?? (login.body as unknown as { token: string }).token}`, 'content-type': 'application/json' };
    const body = { companyName: '简称合同企业', unifiedSocialCreditCode: `91330100${String(Date.now()).slice(-10)}`, legalPersonName: '张三', companyNature: '民营企业', industry: '互联网/软件/信息技术', registeredAddress: '杭州', accessibilityTags: [], recruitmentContactName: '李四', recruitmentContactMobile: '13800000000', businessLicenseFile: { fileId: `license-${randomUUID()}`, fileName: 'license.png', fileUrl: '/materials/dev/license.png' } };
    for (const shortName of [undefined, null, '']) {
      const saved = await request<{ company: { companyShortName: string | null } }>(baseUrl, '/api/v1/enterprise/company-onboarding-submissions', { method: 'POST', headers, body: JSON.stringify({ ...body, companyShortName: shortName }) });
      assert.equal(saved.status, 201, JSON.stringify(saved.body));
      assert.equal(saved.body.data?.company.companyShortName, null);
    }
    const named = await request<{ company: { companyShortName: string | null } }>(baseUrl, '/api/v1/enterprise/company-onboarding-submissions', { method: 'POST', headers, body: JSON.stringify({ ...body, companyShortName: '简称' }) });
    assert.equal(named.status, 201, JSON.stringify(named.body));
    assert.equal(named.body.data?.company.companyShortName, '简称');
    const invalid = await request<unknown>(baseUrl, '/api/v1/enterprise/company-onboarding-submissions', { method: 'POST', headers, body: JSON.stringify({ ...body, companyShortName: '超过十个字符的企业简称' }) });
    assert.equal(invalid.status, 400);
  } finally {
    if (accountId) await prisma.rbacAccountRole.deleteMany({ where: { accountId } });
    if (accountId) await prisma.authSession.deleteMany({ where: { accountId } });
    if (accountId) await prisma.authAccount.delete({ where: { id: accountId } });
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('company short name optional PostgreSQL HTTP contract passed')).catch((error) => { console.error(error); process.exitCode = 1; });
