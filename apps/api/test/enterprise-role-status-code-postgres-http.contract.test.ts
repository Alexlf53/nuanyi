import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type ApiResponse<T> = { success: boolean; data?: T; error?: { code: string; message: string }; message?: string | string[] };
type EnterpriseRole = {
  roleId: string;
  roleName: string;
  roleStatus: 'active' | 'disabled';
  statusLabel: string;
  permissionCodes: EnterprisePermissionCode[];
};

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function boot() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function approveCompany(prisma: PrismaService, companyId: string) {
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `role-status-onboarding-${randomUUID()}`,
      auditType: 'company_onboarding', companyId, adminMobile: '13800000000', companyName: '角色状态合同企业',
      unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      legalPersonName: '企业负责人', companyNature: '民营企业', industry: '互联网/软件/信息技术', registeredAddress: '杭州市西湖区',
      accessibilityTags: [], recruitmentContactName: '招聘联系人', recruitmentContactMobile: '13800000000',
      authStatus: 'approved', status: 'approved', submittedAt: now, reviewedAt: now, latestUpdatedAt: now,
      uniqueKey: `role-status-onboarding-${companyId}`,
    },
  });
}

async function enterpriseToken(prisma: PrismaService, baseUrl: string, companyId: string, roleId?: string) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise', accountKey: `role-status-account-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId,
    },
  });
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: EnterpriseRoleCode.Admin, companyId: null } });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: roleId ?? role.id } });
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const companyId = `role-status-company-${randomUUID()}`;
  const runtime = await boot();
  const accountIds: string[] = [];
  let customRoleId: string | undefined;
  try {
    await approveCompany(runtime.prisma, companyId);
    const admin = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyId);
    accountId = admin.accountId;
    const headers = { authorization: `Bearer ${admin.token}`, 'content-type': 'application/json' };
    const create = await request<ApiResponse<EnterpriseRole>>(runtime.baseUrl, '/api/v1/enterprise/roles', {
      method: 'POST', headers,
      body: JSON.stringify({ roleName: '状态码合同角色', permissionCodes: [EnterprisePermissionCode.ApplicationView] }),
    });
    assert.equal(create.status, 201, JSON.stringify(create.body));
    assert.ok(create.body.data);
    customRoleId = create.body.data.roleId;
    assert.equal(customRoleId.startsWith('enterprise_custom_'), true);
    assert.equal(create.body.data.roleStatus, 'active');
    assert.equal(create.body.data.statusLabel, '启用');

    const listedActive = await request<ApiResponse<{ items: EnterpriseRole[] }>>(runtime.baseUrl, '/api/v1/enterprise/roles', { headers });
    assert.equal(listedActive.status, 200, JSON.stringify(listedActive.body));
    const activeRole = listedActive.body.data?.items.find((role) => role.roleId === customRoleId);
    assert.ok(activeRole);
    assert.equal(activeRole.roleStatus, 'active');
    assert.equal(activeRole.statusLabel, '启用');

    const edited = await request<ApiResponse<EnterpriseRole>>(runtime.baseUrl, `/api/v1/enterprise/roles/${customRoleId}`, {
      method: 'PUT', headers,
      body: JSON.stringify({ roleName: '状态码合同角色已编辑', permissionCodes: [EnterprisePermissionCode.ApplicationView] }),
    });
    assert.equal(edited.status, 200, JSON.stringify(edited.body));
    assert.equal(edited.body.data?.roleStatus, 'active');
    assert.equal(edited.body.data?.statusLabel, '启用');

    const disabled = await request<ApiResponse<EnterpriseRole>>(runtime.baseUrl, `/api/v1/enterprise/roles/${customRoleId}/status`, {
      method: 'PATCH', headers, body: JSON.stringify({ roleStatus: 'disabled' }),
    });
    assert.equal(disabled.status, 200, JSON.stringify(disabled.body));
    assert.equal(disabled.body.data?.roleStatus, 'disabled');
    assert.equal(disabled.body.data?.statusLabel, '停用');

    const deniedBinding = await request<ApiResponse<unknown>>(runtime.baseUrl, `/api/v1/enterprise/accounts/${admin.accountId}/roles`, {
      method: 'PUT', headers,
      body: JSON.stringify({ roleIds: [customRoleId] }),
    });
    assert.equal(deniedBinding.status, 409, JSON.stringify(deniedBinding.body));
    assert.equal(deniedBinding.body.message, '停用角色不允许绑定');

    const disabledRoleAccount = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyId, `enterprise:${customRoleId}`);
    accountIds.push(disabledRoleAccount.accountId);
    const disabledRoleAccess = await request<ApiResponse<unknown>>(runtime.baseUrl, '/api/v1/enterprise/applications', {
      headers: { authorization: `Bearer ${disabledRoleAccount.token}` },
    });
    assert.equal(disabledRoleAccess.status, 403, JSON.stringify(disabledRoleAccess.body));

    const listedDisabled = await request<ApiResponse<{ items: EnterpriseRole[] }>>(runtime.baseUrl, '/api/v1/enterprise/roles', { headers });
    const disabledRole = listedDisabled.body.data?.items.find((role) => role.roleId === customRoleId);
    assert.ok(disabledRole);
    assert.equal(disabledRole.roleStatus, 'disabled');
    assert.equal(disabledRole.statusLabel, '停用');

    const enabled = await request<ApiResponse<EnterpriseRole>>(runtime.baseUrl, `/api/v1/enterprise/roles/${customRoleId}/status`, {
      method: 'PATCH', headers, body: JSON.stringify({ roleStatus: 'active' }),
    });
    assert.equal(enabled.status, 200, JSON.stringify(enabled.body));
    assert.equal(enabled.body.data?.roleStatus, 'active');
    assert.equal(enabled.body.data?.statusLabel, '启用');
  } finally {
    accountIds.push(...(await runtime.prisma.authAccount.findMany({
      where: { companyId }, select: { id: true },
    })).map((account) => account.id));
    if (accountIds.length > 0) {
      await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
      await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
      await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    }
    if (customRoleId) await runtime.prisma.rbacRole.deleteMany({ where: { id: `enterprise:${customRoleId}` } });
    await runtime.prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('enterprise role status code PostgreSQL HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
