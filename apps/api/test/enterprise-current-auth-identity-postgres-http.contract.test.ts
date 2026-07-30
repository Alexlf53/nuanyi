import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiError {
  success: false;
  error: { code: string; message: string };
}

interface EnterpriseCurrentAuthIdentity {
  accountId: string;
  accountName: string;
  companyId: string;
  companyName: string;
}

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const previousSeed = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const suffix = randomUUID();
  const companyId = `enterprise-current-identity-company-${suffix}`;
  const roleId = `enterprise-current-identity-role-${suffix}`;
  const roleCode = `enterprise_current_identity_${suffix.replace(/-/g, '')}`;
  const accountIds: string[] = [];
  let createdJobCreatePermission = false;

  try {
    const jobCreatePermission = await prisma.rbacPermission.findUnique({
      where: { code: EnterprisePermissionCode.JobCreate },
      select: { code: true },
    });
    if (!jobCreatePermission) {
      await prisma.rbacPermission.create({
        data: {
          code: EnterprisePermissionCode.JobCreate,
          surface: 'enterprise',
          name: '发布职位',
          type: 'button',
          description: '企业职位创建权限',
        },
      });
      createdJobCreatePermission = true;
    }

    await prisma.companyOnboardingAuditTask.create({
      data: {
        id: `enterprise-current-identity-task-${suffix}`,
        auditType: 'company_onboarding',
        companyId,
        adminMobile: '13800000000',
        companyName: '当前身份读取企业',
        companyShortName: null,
        unifiedSocialCreditCode: `91330100${suffix.replace(/-/g, '').slice(0, 10)}`,
        legalPersonName: '企业负责人',
        companyNature: '民营企业',
        companySize: null,
        industry: '互联网/软件/信息技术',
        registeredAddress: '杭州市西湖区',
        accessibilityTags: [],
        recruitmentContactName: '招聘联系人',
        recruitmentContactMobile: '13800000000',
        companyBenefits: [],
        authStatus: 'approved',
        status: 'approved',
        submittedAt: new Date(),
        latestUpdatedAt: new Date(),
        uniqueKey: `enterprise-current-identity-${suffix}`,
      },
    });
    await prisma.rbacRole.create({
      data: {
        id: roleId,
        surface: 'enterprise',
        companyId,
        code: roleCode,
        name: '仅职位创建权限',
        statusLabel: '启用',
        rolePermissions: { create: [{ permissionCode: EnterprisePermissionCode.JobCreate }] },
      },
    });

    const password = createPasswordHash('CurrentIdentity2026');
    const account = await prisma.authAccount.create({
      data: {
        surface: 'enterprise',
        accountKey: `enterprise-current-identity-${suffix}`,
        phone: `1${String(Date.now()).slice(-10)}`,
        passwordHash: password.passwordHash,
        passwordSalt: password.passwordSalt,
        status: 'active',
        companyId,
        displayName: '职位创建专员',
        registeredCompanyName: '注册企业全称',
        certifiedCompanyName: '当前身份读取企业',
        roleBindings: { create: [{ roleId }] },
      },
    });
    accountIds.push(account.id);
    const otherAccount = await prisma.authAccount.create({
      data: {
        surface: 'enterprise',
        accountKey: `enterprise-current-identity-other-${suffix}`,
        phone: `1${String(Date.now() + 1).slice(-10)}`,
        passwordHash: password.passwordHash,
        passwordSalt: password.passwordSalt,
        status: 'active',
        companyId,
        displayName: '其他企业账号',
        registeredCompanyName: '注册企业全称',
        certifiedCompanyName: '当前身份读取企业',
      },
    });
    accountIds.push(otherAccount.id);

    const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: account.phone, password: 'CurrentIdentity2026' }),
    });
    assert.equal(login.status, 201, JSON.stringify(login.body));

    const readback = await request<ApiSuccess<EnterpriseCurrentAuthIdentity>>(
      baseUrl,
      `/api/v1/enterprise/auth/me?accountId=${otherAccount.id}`,
      { headers: { authorization: `Bearer ${login.body.token}` } },
    );
    assert.equal(readback.status, 200, JSON.stringify(readback.body));
    assert.deepEqual(readback.body.data, {
      accountId: account.id,
      accountName: '职位创建专员',
      companyId,
      companyName: '当前身份读取企业',
    });
    for (const forbiddenField of ['phone', 'password', 'passwordHash', 'passwordSalt', 'roles', 'permissions']) {
      assert.equal(Object.hasOwn(readback.body.data, forbiddenField), false, `current identity must not include ${forbiddenField}`);
    }

    const accountList = await request<ApiError>(baseUrl, '/api/v1/enterprise/accounts', {
      headers: { authorization: `Bearer ${login.body.token}` },
    });
    assert.equal(accountList.status, 403, JSON.stringify(accountList.body));
    assert.equal(accountList.body.error.code, 'AUTH_PERMISSION_DENIED');

    const missingBearer = await request<ApiError>(baseUrl, '/api/v1/enterprise/auth/me');
    assert.equal(missingBearer.status, 401);
    const invalidBearer = await request<ApiError>(baseUrl, '/api/v1/enterprise/auth/me', {
      headers: { authorization: 'Bearer invalid-enterprise-session' },
    });
    assert.equal(invalidBearer.status, 401);
  } finally {
    await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await prisma.rbacRole.deleteMany({ where: { id: roleId } });
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId } });
    if (createdJobCreatePermission) {
      await prisma.rbacPermission.delete({ where: { code: EnterprisePermissionCode.JobCreate } });
    }
    await app.close();
    if (previousMode === undefined) delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    else process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
    if (previousSeed === undefined) delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
    else process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = previousSeed;
  }
}

void main().then(() => console.log('enterprise current auth identity PostgreSQL HTTP contract passed'));
