import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { PlatformPermissionCode, PlatformRoleCode } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type OnboardingStatus = 'third_party_pending' | 'third_party_failed' | 'platform_pending' | 'approved' | 'rejected';
type ListResponse = {
  success: boolean;
  data: {
    items: Array<{
      auditTaskId: string;
      companyName: string;
      status: OnboardingStatus;
      logoFile?: { fileId: string; fileName: string; fileUrl: string; mimeType?: string };
      auditHistoryCount: number;
      operationLogCount: number;
    }>;
    pagination: { page: number; pageSize: number; totalItems: number; totalPages: number; hasMore: boolean };
    statusCounts: Record<OnboardingStatus, number>;
  };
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

async function createAdminToken(
  prisma: PrismaService,
  baseUrl: string,
  roleCode: 'platform_admin' | 'service_staff',
) {
  const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'platform', code: roleCode } });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `company-onboarding-query-${roleCode}-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
    },
  });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await request<{
    token: string;
    roles: PlatformRoleCode[];
    permissions: PlatformPermissionCode[];
  }>(baseUrl, '/api/v1/admin/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ credential: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  if (roleCode === 'platform_admin') {
    assert.equal(login.body.roles.includes(PlatformRoleCode.PlatformAdmin), true);
    assert.equal(login.body.permissions.includes(PlatformPermissionCode.AuditRead), true);
  } else {
    assert.equal(login.body.permissions.includes(PlatformPermissionCode.AuditRead), false);
  }
  return { accountId: account.id, token: login.body.token };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const fixture = randomUUID();
  let first = await boot();
  let second: Awaited<ReturnType<typeof boot>> | undefined;
  const accountIds: string[] = [];
  const companyIds: string[] = [];
  const auditTaskIds: string[] = [];
  const createdRoleIds: string[] = [];
  const createdPermissionCodes: string[] = [];
  try {
    await ensurePlatformRoles(first.prisma, createdRoleIds, createdPermissionCodes);
    const admin = await createAdminToken(first.prisma, first.baseUrl, 'platform_admin');
    const denied = await createAdminToken(first.prisma, first.baseUrl, 'service_staff');
    accountIds.push(admin.accountId, denied.accountId);
    const domain = first.app.get(CompanyOnboardingDomainService);
    const tasks = await Promise.all([
      submitFixture(domain, fixture, '甲医疗科技', 'platform_pending', companyIds),
      submitFixture(domain, fixture, '乙医疗服务', 'approved', companyIds),
      submitFixture(domain, fixture, '丙物流公司', 'rejected', companyIds),
    ]);
    auditTaskIds.push(...tasks.map((task) => task.auditTaskId));
    await Promise.all(tasks.map((task, index) => first.prisma.companyOnboardingAuditTask.update({
      where: { id: task.auditTaskId },
      data: {
        submittedAt: new Date(`2026-07-0${index + 1}T10:00:00.000Z`),
        latestUpdatedAt: new Date(`2026-07-0${index + 1}T10:00:00.000Z`),
      },
    })));

    assert.equal((await request<ListResponse>(first.baseUrl, '/api/v1/admin/audit-tasks?auditType=company_onboarding')).status, 401);
    assert.equal((await request<ListResponse>(first.baseUrl, '/api/v1/admin/audit-tasks?auditType=company_onboarding', { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);

    const headers = { authorization: `Bearer ${admin.token}`, 'x-admin-session-account-id': 'forged-account' };
    const firstPage = await request<ListResponse>(first.baseUrl, '/api/v1/admin/audit-tasks?auditType=company_onboarding&keyword=%E5%8C%BB%E7%96%97&page=1&pageSize=1', { headers });
    assert.equal(firstPage.status, 200, JSON.stringify(firstPage.body));
    assert.equal(firstPage.body.data.pagination.totalItems, 2);
    assert.equal(firstPage.body.data.pagination.totalPages, 2);
    assert.equal(firstPage.body.data.pagination.hasMore, true);
    assert.deepEqual(firstPage.body.data.statusCounts, {
      third_party_pending: 0,
      third_party_failed: 0,
      platform_pending: 1,
      approved: 1,
      rejected: 0,
    });

    const secondPage = await request<ListResponse>(first.baseUrl, '/api/v1/admin/audit-tasks?auditType=company_onboarding&keyword=%E5%8C%BB%E7%96%97&page=2&pageSize=1', { headers });
    assert.equal(secondPage.status, 200);
    assert.equal(secondPage.body.data.items.length, 1);
    assert.equal(secondPage.body.data.pagination.hasMore, false);

    const statusTab = await request<ListResponse>(first.baseUrl, '/api/v1/admin/audit-tasks?auditType=company_onboarding&keyword=%E5%8C%BB%E7%96%97&status=approved&page=1&pageSize=20', { headers });
    assert.equal(statusTab.status, 200);
    assert.equal(statusTab.body.data.items.length, 1);
    assert.deepEqual(statusTab.body.data.statusCounts, firstPage.body.data.statusCounts);

    const dateFiltered = await request<ListResponse>(first.baseUrl, '/api/v1/admin/audit-tasks?auditType=company_onboarding&dateFrom=2026-07-02&dateTo=2026-07-02&page=1&pageSize=20', { headers });
    assert.equal(dateFiltered.status, 200);
    assert.deepEqual(dateFiltered.body.data.items.map((item) => item.companyName), ['乙医疗服务']);
    assert.equal(dateFiltered.body.data.statusCounts.approved, 1);
    assert.deepEqual(dateFiltered.body.data.items[0]?.logoFile, {
      fileId: `company-onboarding-logo-${fixture}`,
      fileName: 'company-logo.png',
      fileUrl: '/materials/dev/company-logo.png',
      mimeType: 'image/png',
    });
    const noLogo = await request<ListResponse>(first.baseUrl, '/api/v1/admin/audit-tasks?auditType=company_onboarding&keyword=%E7%94%B2%E5%8C%BB%E7%96%97&page=1&pageSize=20', { headers });
    assert.equal(noLogo.status, 200, JSON.stringify(noLogo.body));
    assert.equal(noLogo.body.data.items[0]?.logoFile, undefined);

    for (const invalidQuery of ['status=unknown', 'dateFrom=invalid', 'dateFrom=2026-07-03&dateTo=2026-07-01', 'page=0', 'pageSize=101', 'keyword=']) {
      const invalid = await request<{ success: false }>(first.baseUrl, `/api/v1/admin/audit-tasks?auditType=company_onboarding&${invalidQuery}`, { headers });
      assert.equal(invalid.status, 400, invalidQuery);
    }

    await first.app.close();
    second = await boot();
    const reread = await request<ListResponse>(second.baseUrl, '/api/v1/admin/audit-tasks?auditType=company_onboarding&keyword=%E5%8C%BB%E7%96%97&page=1&pageSize=20', { headers });
    assert.equal(reread.status, 200, JSON.stringify(reread.body));
    assert.equal(reread.body.data.pagination.totalItems, 2);
    assert.deepEqual(reread.body.data.statusCounts, firstPage.body.data.statusCounts);
    assert.deepEqual(
      reread.body.data.items.map(({ auditHistoryCount, operationLogCount }) => ({ auditHistoryCount, operationLogCount })),
      [{ auditHistoryCount: 1, operationLogCount: 1 }, { auditHistoryCount: 1, operationLogCount: 1 }],
    );
    const pendingTask = reread.body.data.items.find((item) => item.auditTaskId === tasks[0].auditTaskId);
    assert.deepEqual(
      { auditHistoryCount: pendingTask?.auditHistoryCount, operationLogCount: pendingTask?.operationLogCount },
      { auditHistoryCount: 1, operationLogCount: 1 },
    );

    const detail = await request<{ success: true; data: { auditTaskId: string; auditHistoryCount: number; operationLogCount: number } }>(
      second.baseUrl,
      `/api/v1/admin/audit-tasks/${tasks[0].auditTaskId}`,
      { headers },
    );
    assert.equal(detail.status, 200, JSON.stringify(detail.body));
    assert.deepEqual(
      { auditHistoryCount: detail.body.data.auditHistoryCount, operationLogCount: detail.body.data.operationLogCount },
      { auditHistoryCount: 1, operationLogCount: 1 },
    );
    const logs = await request<{ success: true; data: { logs: unknown[] } }>(
      second.baseUrl,
      `/api/v1/admin/audit-tasks/${tasks[0].auditTaskId}/logs?page=1&pageSize=20`,
      { headers },
    );
    assert.equal(logs.status, 200, JSON.stringify(logs.body));
    assert.equal(logs.body.data.logs.length, 1);
    const reviewed = await request<{ success: true; data: { authStatus: OnboardingStatus; auditHistoryCount: number; operationLogCount: number } }>(
      second.baseUrl,
      `/api/v1/admin/audit-tasks/${tasks[0].auditTaskId}/reviews`,
      { method: 'POST', headers: { ...headers, 'content-type': 'application/json' }, body: JSON.stringify({ result: 'approved' }) },
    );
    assert.equal(reviewed.status, 201, JSON.stringify(reviewed.body));
    assert.deepEqual(
      { authStatus: reviewed.body.data.authStatus, auditHistoryCount: reviewed.body.data.auditHistoryCount, operationLogCount: reviewed.body.data.operationLogCount },
      { authStatus: 'approved', auditHistoryCount: 2, operationLogCount: 2 },
    );
    const reviewedDetail = await request<{ success: true; data: { authStatus: OnboardingStatus; auditHistoryCount: number; operationLogCount: number } }>(
      second.baseUrl,
      `/api/v1/admin/audit-tasks/${tasks[0].auditTaskId}`,
      { headers },
    );
    assert.equal(reviewedDetail.status, 200);
    assert.deepEqual(
      { authStatus: reviewedDetail.body.data.authStatus, auditHistoryCount: reviewedDetail.body.data.auditHistoryCount, operationLogCount: reviewedDetail.body.data.operationLogCount },
      { authStatus: 'approved', auditHistoryCount: 2, operationLogCount: 2 },
    );
  } finally {
    const prisma = second?.prisma ?? first.prisma;
    await prisma.companyOnboardingOperationLog.deleteMany({ where: { auditTaskId: { in: auditTaskIds } } });
    await prisma.companyOnboardingAuditHistory.deleteMany({ where: { auditTaskId: { in: auditTaskIds } } });
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: companyIds } } });
    await prisma.file.deleteMany({ where: { ownerId: { in: companyIds } } });
    await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await prisma.rbacRole.deleteMany({ where: { id: { in: createdRoleIds } } });
    await prisma.rbacPermission.deleteMany({ where: { code: { in: createdPermissionCodes } } });
    await second?.app.close();
    await first.app.close().catch(() => undefined);
  }
}

async function ensurePlatformRoles(
  prisma: PrismaService,
  createdRoleIds: string[],
  createdPermissionCodes: string[],
): Promise<void> {
  const auditRead = await prisma.rbacPermission.findUnique({ where: { code: PlatformPermissionCode.AuditRead } });
  if (!auditRead) {
    await prisma.rbacPermission.create({
      data: {
        code: PlatformPermissionCode.AuditRead,
        surface: 'platform',
        name: '审核中心查看',
        type: 'menu',
        description: '测试平台审核列表读取权限。',
      },
    });
    createdPermissionCodes.push(PlatformPermissionCode.AuditRead);
  }

  for (const [code, name, permissionCodes] of [
    ['platform_admin', '平台管理员', [PlatformPermissionCode.AuditRead]],
    ['service_staff', '客服专员', []],
  ] as const) {
    const existing = await prisma.rbacRole.findFirst({ where: { surface: 'platform', code } });
    if (existing) continue;

    const role = await prisma.rbacRole.create({
      data: {
        id: `company-onboarding-query-role-${code}-${randomUUID()}`,
        surface: 'platform',
        code,
        name,
        rolePermissions: permissionCodes.length > 0
          ? { create: permissionCodes.map((permissionCode) => ({ permissionCode })) }
          : undefined,
      },
    });
    createdRoleIds.push(role.id);
  }
}

async function submitFixture(
  domain: CompanyOnboardingDomainService,
  fixture: string,
  companyName: string,
  status: 'platform_pending' | 'approved' | 'rejected',
  companyIds: string[],
) {
  const companyId = `company-onboarding-query-${randomUUID()}`;
  companyIds.push(companyId);
  const task = await domain.saveProfile({
    companyId,
    adminMobile: '13900001234',
    companyName,
    companyShortName: companyName.slice(0, 4),
    unifiedSocialCreditCode: `91330106${randomUUID().replaceAll('-', '').slice(0, 10)}`,
    legalPersonName: '测试法人',
    companyNature: '民营企业',
    industry: '互联网/软件/信息技术',
    registeredAddress: '浙江省杭州市西湖区测试路 1 号',
    accessibilityTags: ['可远程'],
    recruitmentContactName: '测试联系人',
    recruitmentContactMobile: '13800138000',
    businessLicenseFile: {
      fileId: `license-${randomUUID()}`,
      fileName: 'business-license.png',
      fileUrl: '/materials/dev/business-license.png',
      mimeType: 'image/png',
    },
    ...(companyName === '乙医疗服务' ? {
      logoFile: {
        fileId: `company-onboarding-logo-${fixture}`,
        fileName: 'company-logo.png',
        fileUrl: '/materials/dev/company-logo.png',
        mimeType: 'image/png',
      },
    } : {}),
  }, { enableThirdPartyVerification: false, enablePlatformAudit: true });
  if (status === 'platform_pending') return task;
  return domain.review({ auditTaskId: task.auditTaskId, result: status, reviewerId: `reviewer-${fixture}`, rejectReason: status === 'rejected' ? '资料不完整' : undefined });
}

void main().then(() => console.log('company onboarding query counts HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
