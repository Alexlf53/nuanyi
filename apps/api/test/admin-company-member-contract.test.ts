import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiErrorBody {
  success?: false;
  error?: {
    code?: string;
    message?: string | string[];
  } | string;
}

interface CompanyMemberTierDto {
  code: string;
  name: string;
}

interface CompanyMemberListItemDto {
  companyId: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  currentTier: CompanyMemberTierDto;
  latestUpdatedAt: string;
}

interface CompanyMemberChangeLogDto {
  logId: string;
  operatorName: string;
  operatorAccountId: string;
  operatedAt: string;
  fromTier: CompanyMemberTierDto;
  toTier: CompanyMemberTierDto;
}

interface PageResponseDto<T> {
  items: T[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);

  return { status: response.status, body: await response.json() as T };
}

function uniquePhone(prefix: '136' | '137' | '138' | '139'): string {
  return `${prefix}${randomUUID().replace(/\D/g, '').slice(0, 8)}`;
}

async function seedAdminAccount(prisma: PrismaService, accountId: string, displayName: string, roleCode: PlatformRoleCode) {
  const password = createPasswordHash('AdminCompanyMember2026');
  const role = await prisma.rbacRole.findFirstOrThrow({
    where: { surface: 'platform', code: roleCode },
    select: { id: true },
  });
  return prisma.authAccount.create({
    data: {
      id: accountId,
      surface: 'admin',
      accountKey: `admin-${accountId}`,
      phone: uniquePhone('139'),
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      mustChangePassword: false,
      displayName,
      roleBindings: { create: [{ roleId: role.id }] },
    },
  });
}

async function loginAdmin(baseUrl: string, phone: string): Promise<string> {
  const response = await requestJson<{ token: string }>(baseUrl, '/api/v1/admin/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ credential: phone, password: 'AdminCompanyMember2026' }),
  });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body.token;
}

function bearerHeaders(token: string): Record<string, string> {
  return { authorization: `Bearer ${token}` };
}

async function seedApprovedMemberCompany(prisma: PrismaService, input: {
  companyId: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  tierCode: 'normal' | 'gold' | 'diamond' | 'super';
  tierUpdatedAt: string;
  latestTaskId: string;
  latestTaskUpdatedAt: string;
}) {
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: input.latestTaskId,
      auditType: 'company_onboarding',
      companyId: input.companyId,
      adminMobile: uniquePhone('137'),
      companyName: input.companyName,
      companyShortName: input.companyShortName,
      unifiedSocialCreditCode: input.unifiedSocialCreditCode,
      legalPersonName: '法人代表',
      companyNature: 'private',
      industry: 'internet',
      registeredAddress: '上海市浦东新区世纪大道 1 号',
      accessibilityTags: ['accessible_restroom'],
      recruitmentContactName: '招聘负责人',
      recruitmentContactMobile: uniquePhone('138'),
      authStatus: 'approved',
      status: 'approved',
      rejectReason: null,
      submittedAt: new Date('2026-07-16T00:00:00.000Z'),
      reviewedAt: new Date('2026-07-16T00:30:00.000Z'),
      latestUpdatedAt: new Date(input.latestTaskUpdatedAt),
      uniqueKey: `${input.companyId}-approved`,
      reviewerId: 'admin-reviewer',
    },
  });
  await prisma.companyMemberProfile.create({
    data: {
      companyId: input.companyId,
      tierCode: input.tierCode,
      tierUpdatedAt: new Date(input.tierUpdatedAt),
    },
  });
}

async function seedLatestPendingCompany(prisma: PrismaService, input: {
  companyId: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  tierUpdatedAt: string;
}) {
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `${input.companyId}-pending-task`,
      auditType: 'company_onboarding',
      companyId: input.companyId,
      adminMobile: uniquePhone('136'),
      companyName: `${input.companyName}（重提）`,
      companyShortName: input.companyShortName,
      unifiedSocialCreditCode: input.unifiedSocialCreditCode,
      legalPersonName: '新法人',
      companyNature: 'private',
      industry: 'internet',
      registeredAddress: '杭州市余杭区未来街道 2 号',
      accessibilityTags: ['accessible_path'],
      recruitmentContactName: '新招聘负责人',
      recruitmentContactMobile: uniquePhone('137'),
      authStatus: 'platform_pending',
      status: 'platform_pending',
      rejectReason: null,
      submittedAt: new Date('2026-07-16T00:00:00.000Z'),
      reviewedAt: null,
      latestUpdatedAt: new Date('2026-07-16T02:00:00.000Z'),
      uniqueKey: `${input.companyId}-pending`,
      reviewerId: null,
    },
  });
  await prisma.companyMemberProfile.create({
    data: {
      companyId: input.companyId,
      tierCode: 'normal',
      tierUpdatedAt: new Date(input.tierUpdatedAt),
    },
  });
}

async function main() {
  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const previousSeed = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const writerAccountId = `admin-company-member-${randomUUID()}`;
  const batchKey = randomUUID().slice(0, 8);
  const listedCompanyId = `company-member-approved-${batchKey}`;
  const secondListedCompanyId = `company-member-approved-second-${batchKey}`;
  const hiddenCompanyId = `company-member-hidden-${batchKey}`;
  const accountIds: string[] = [];

  const { app, baseUrl, prisma } = await createApp();

  try {
    const writer = await seedAdminAccount(prisma, writerAccountId, '会员运营管理员', PlatformRoleCode.PlatformAdmin);
    const memberStaff = await seedAdminAccount(prisma, `admin-company-member-staff-${batchKey}`, '会员运营客服', PlatformRoleCode.ServiceStaff);
    accountIds.push(writer.id, memberStaff.id);
    const writerToken = await loginAdmin(baseUrl, writer.phone);
    const memberStaffToken = await loginAdmin(baseUrl, memberStaff.phone);
    await seedApprovedMemberCompany(prisma, {
      companyId: listedCompanyId,
      companyName: `企业会员合同公司A-${batchKey}`,
      companyShortName: `合同A-${batchKey}`,
      unifiedSocialCreditCode: `91310000${batchKey.toUpperCase()}01`,
      tierCode: 'normal',
      tierUpdatedAt: '2026-07-16T03:00:00.000Z',
      latestTaskId: `${listedCompanyId}-task`,
      latestTaskUpdatedAt: '2026-07-16T03:00:00.000Z',
    });
    await seedApprovedMemberCompany(prisma, {
      companyId: secondListedCompanyId,
      companyName: `企业会员合同公司B-${batchKey}`,
      companyShortName: `合同B-${batchKey}`,
      unifiedSocialCreditCode: `91310000${batchKey.toUpperCase()}02`,
      tierCode: 'gold',
      tierUpdatedAt: '2026-07-16T04:00:00.000Z',
      latestTaskId: `${secondListedCompanyId}-task`,
      latestTaskUpdatedAt: '2026-07-16T04:00:00.000Z',
    });
    await seedLatestPendingCompany(prisma, {
      companyId: hiddenCompanyId,
      companyName: `企业会员隐藏公司-${batchKey}`,
      companyShortName: `隐藏-${batchKey}`,
      unifiedSocialCreditCode: `91310000${batchKey.toUpperCase()}03`,
      tierUpdatedAt: '2026-07-16T05:00:00.000Z',
    });

    const unauthenticated = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/admin/company-members?keyword=${batchKey}`,
    );
    assert.equal(unauthenticated.status, 401);

    const forbiddenList = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/admin/company-members?keyword=${batchKey}`,
      { headers: bearerHeaders(memberStaffToken) },
    );
    assert.equal(forbiddenList.status, 403, JSON.stringify(forbiddenList.body));

    const listed = await requestJson<ApiSuccess<PageResponseDto<CompanyMemberListItemDto>>>(
      baseUrl,
      `/api/v1/admin/company-members?keyword=${batchKey}&page=1&pageSize=10`,
      { headers: bearerHeaders(writerToken) },
    );
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    assert.equal(listed.body.data.pagination.totalItems, 2);
    assert.deepEqual(
      listed.body.data.items.map((item) => item.companyId),
      [secondListedCompanyId, listedCompanyId],
    );
    assert.deepEqual(listed.body.data.items[0]?.currentTier, { code: 'gold', name: '黄金会员' });
    assert.equal(listed.body.data.items.some((item) => item.companyId === hiddenCompanyId), false);

    const forbiddenUpdate = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/admin/company-members/${listedCompanyId}/tier`,
      {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', ...bearerHeaders(memberStaffToken) },
        body: JSON.stringify({ tierCode: 'super' }),
      },
    );
    assert.equal(forbiddenUpdate.status, 403, JSON.stringify(forbiddenUpdate.body));

    const updated = await requestJson<ApiSuccess<CompanyMemberListItemDto>>(
      baseUrl,
      `/api/v1/admin/company-members/${listedCompanyId}/tier`,
      {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', ...bearerHeaders(writerToken) },
        body: JSON.stringify({ tierCode: 'super' }),
      },
    );
    assert.equal(updated.status, 200, JSON.stringify(updated.body));
    assert.deepEqual(updated.body.data.currentTier, { code: 'super', name: '超级会员' });
    const updatedAt = updated.body.data.latestUpdatedAt;

    const logs = await requestJson<ApiSuccess<PageResponseDto<CompanyMemberChangeLogDto>>>(
      baseUrl,
      `/api/v1/admin/company-members/${listedCompanyId}/tier-change-logs?page=1&pageSize=10`,
      { headers: bearerHeaders(writerToken) },
    );
    assert.equal(logs.status, 200, JSON.stringify(logs.body));
    assert.equal(logs.body.data.pagination.totalItems, 1);
    assert.deepEqual(logs.body.data.items[0], {
      logId: logs.body.data.items[0]?.logId,
      operatorName: '会员运营管理员',
      operatorAccountId: writerAccountId,
      operatedAt: logs.body.data.items[0]?.operatedAt,
      fromTier: { code: 'normal', name: '普通会员' },
      toTier: { code: 'super', name: '超级会员' },
    });

    const idempotent = await requestJson<ApiSuccess<CompanyMemberListItemDto>>(
      baseUrl,
      `/api/v1/admin/company-members/${listedCompanyId}/tier`,
      {
        method: 'PATCH',
        headers: { 'content-type': 'application/json', ...bearerHeaders(writerToken) },
        body: JSON.stringify({ tierCode: 'super' }),
      },
    );
    assert.equal(idempotent.status, 200, JSON.stringify(idempotent.body));
    assert.equal(idempotent.body.data.latestUpdatedAt, updatedAt);

    const logsAfterIdempotent = await requestJson<ApiSuccess<PageResponseDto<CompanyMemberChangeLogDto>>>(
      baseUrl,
      `/api/v1/admin/company-members/${listedCompanyId}/tier-change-logs?page=1&pageSize=10`,
      { headers: bearerHeaders(writerToken) },
    );
    assert.equal(logsAfterIdempotent.status, 200, JSON.stringify(logsAfterIdempotent.body));
    assert.equal(logsAfterIdempotent.body.data.pagination.totalItems, 1);

    const forbiddenLogs = await requestJson<ApiErrorBody>(
      baseUrl,
      `/api/v1/admin/company-members/${listedCompanyId}/tier-change-logs?page=1&pageSize=10`,
      { headers: bearerHeaders(memberStaffToken) },
    );
    assert.equal(forbiddenLogs.status, 403, JSON.stringify(forbiddenLogs.body));
  } finally {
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

void main().then(() => console.log('admin company member contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
