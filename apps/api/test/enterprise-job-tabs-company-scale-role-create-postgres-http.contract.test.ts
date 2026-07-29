import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { EnterprisePermissionCode, EnterpriseRoleCode, JobStatus } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiSuccess<T> { success: true; data: T }
interface ApiError { success: false; error: { code: string; message: string } }

interface CompanyFileRead {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  createdAt?: string;
}

interface CompanyProfileRead {
  adminMobile?: string;
  companySize?: string;
  logoFile: CompanyFileRead | null;
  businessLicenseFile: CompanyFileRead | null;
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const companyId = `enterprise-tabs-${randomUUID()}`;
  const accountIds: string[] = [];
  const createdRoleCodes: string[] = [];

  try {
    const admin = await createEnterpriseSession(prisma, baseUrl, companyId, true);
    const denied = await createEnterpriseSession(prisma, baseUrl, companyId, false);
    accountIds.push(admin.accountId, denied.accountId);
    const headers = jsonBearer(admin.token);

    const missingSize = await request<ApiError>(baseUrl, '/api/v1/enterprise/company-onboarding-submissions', {
      method: 'POST', headers, body: JSON.stringify(companyBody()),
    });
    assert.equal(missingSize.status, 400, JSON.stringify(missingSize.body));
    assert.equal(await prisma.companyOnboardingAuditTask.count({ where: { companyId } }), 0);

    const initialLicense = await uploadCompanyFile(baseUrl, admin.token, 'initial-license.png');
    const submitted = await request<ApiSuccess<{ company: { companySize?: string } }>>(baseUrl, '/api/v1/enterprise/company-onboarding-submissions', {
      method: 'POST', headers, body: JSON.stringify(companyBody({
        companySize: '20-99人',
        businessLicenseFile: undefined,
        businessLicenseFilePatch: { action: 'replace', file: initialLicense, uploadToken: initialLicense.uploadToken },
      })),
    });
    assert.equal(submitted.status, 201, JSON.stringify(submitted.body));
    assert.equal(submitted.body.data.company.companySize, '20-99人', JSON.stringify(submitted.body));
    const readback = await request<ApiSuccess<{ company: { companySize?: string } }>>(baseUrl, '/api/v1/enterprise/company/profile', { headers: bearer(admin.token) });
    assert.equal(readback.status, 200, JSON.stringify(readback.body));
    assert.equal(readback.body.data.company.companySize, '20-99人');
    const logo = await uploadCompanyFile(baseUrl, admin.token, 'logo.png');
    const license = await uploadCompanyFile(baseUrl, admin.token, 'license.png');
    const updatedProfile = await request<ApiSuccess<{ company: CompanyProfileRead }>>(
      baseUrl,
      '/api/v1/enterprise/company/profile',
      {
      method: 'PUT', headers, body: JSON.stringify({
        companySize: '100-500人',
        logoFilePatch: {
          action: 'replace',
          file: logo,
          uploadToken: logo.uploadToken,
        },
        businessLicenseFilePatch: {
          action: 'replace',
          file: license,
          uploadToken: license.uploadToken,
        },
      }),
      },
    );
    assert.equal(updatedProfile.status, 200, JSON.stringify(updatedProfile.body));
    assert.equal(updatedProfile.body.data.company.companySize, '100-500人');
    assert.equal(updatedProfile.body.data.company.adminMobile, admin.phone);
    assert.equal(updatedProfile.body.data.company.logoFile?.fileName, 'logo.png');
    assert.equal(updatedProfile.body.data.company.logoFile?.fileUrl, `/api/v1/materials/${logo.fileId}/company`);
    assert.equal(updatedProfile.body.data.company.logoFile?.mimeType, 'image/png');
    assert.equal(updatedProfile.body.data.company.businessLicenseFile?.fileName, 'license.png');
    assert.equal(updatedProfile.body.data.company.businessLicenseFile?.fileUrl, `/api/v1/materials/${license.fileId}/company`);
    assert.equal(updatedProfile.body.data.company.businessLicenseFile?.mimeType, 'image/png');
    const profileReadback = await request<ApiSuccess<{ company: CompanyProfileRead }>>(
      baseUrl,
      '/api/v1/enterprise/company/profile',
      { headers: bearer(admin.token) },
    );
    assert.equal(profileReadback.status, 200, JSON.stringify(profileReadback.body));
    assert.equal(profileReadback.body.data.company.logoFile?.fileId, updatedProfile.body.data.company.logoFile?.fileId);
    assert.equal(profileReadback.body.data.company.logoFile?.fileUrl, `/api/v1/materials/${logo.fileId}/company`);
    assert.match(profileReadback.body.data.company.logoFile?.createdAt ?? '', /^\d{4}-\d{2}-\d{2}T/);
    assert.equal(profileReadback.body.data.company.businessLicenseFile?.fileId, updatedProfile.body.data.company.businessLicenseFile?.fileId);
    assert.equal(profileReadback.body.data.company.businessLicenseFile?.fileUrl, `/api/v1/materials/${license.fileId}/company`);
    const logoRead = await requestFile(baseUrl, profileReadback.body.data.company.logoFile?.fileUrl ?? '', {
      headers: bearer(admin.token),
    });
    assert.equal(logoRead.status, 200);
    assert.equal(logoRead.contentType, 'image/png');
    assert.deepEqual(logoRead.bytes, Buffer.from([137, 80, 78, 71]));
    const licenseRead = await requestFile(baseUrl, profileReadback.body.data.company.businessLicenseFile?.fileUrl ?? '', {
      headers: bearer(admin.token),
    });
    assert.equal(licenseRead.status, 200);
    assert.equal(licenseRead.contentType, 'image/png');
    assert.deepEqual(licenseRead.bytes, Buffer.from([137, 80, 78, 71]));
    assert.match(profileReadback.body.data.company.businessLicenseFile?.createdAt ?? '', /^\d{4}-\d{2}-\d{2}T/);
    const invalidSize = await request<ApiError>(baseUrl, '/api/v1/enterprise/company/profile', {
      method: 'PUT', headers, body: JSON.stringify({ companySize: '未知规模' }),
    });
    assert.equal(invalidSize.status, 400);

    await prisma.companyOnboardingAuditTask.updateMany({
      where: { companyId },
      data: { status: 'approved', authStatus: 'approved', reviewedAt: new Date() },
    });
    await createJobs(prisma, companyId);

    await assertJobGroup(baseUrl, admin.token, 'pending_submission', 2, [JobStatus.Draft, JobStatus.AuditRejected]);
    await assertJobGroup(baseUrl, admin.token, 'pending_review', 1, [JobStatus.PendingAudit]);
    await assertJobGroup(baseUrl, admin.token, 'pending_publish', 2, [JobStatus.Approved, JobStatus.Offline]);
    await assertJobGroup(baseUrl, admin.token, 'published', 1, [JobStatus.Published]);
    const legacyStatus = await request<ApiSuccess<{ items: Array<{ status: string }>; pagination: { totalItems: number } }>>(
      baseUrl,
      `/api/v1/enterprise/jobs?status=${JobStatus.AuditRejected}&page=1&pageSize=10`,
      { headers: bearer(admin.token) },
    );
    assert.equal(legacyStatus.status, 200, JSON.stringify(legacyStatus.body));
    assert.equal(legacyStatus.body.data.pagination.totalItems, 1);
    assert.equal(legacyStatus.body.data.items[0]?.status, JobStatus.AuditRejected);
    assert.equal((await request<ApiError>(baseUrl, `/api/v1/enterprise/jobs?status=${JobStatus.Draft}&statusGroup=pending_submission`, { headers: bearer(admin.token) })).status, 400);
    assert.equal((await request<ApiError>(baseUrl, '/api/v1/enterprise/jobs')).status, 401);

    const clientRoleCode = await request<ApiError>(baseUrl, '/api/v1/enterprise/roles', {
      method: 'POST',
      headers,
      body: JSON.stringify({
        roleCode: 'client-controlled-code',
        roleName: '企业自定义招聘角色',
        permissionCodes: [EnterprisePermissionCode.ApplicationView],
      }),
    });
    assert.equal(clientRoleCode.status, 400);

    const createdRole = await request<ApiSuccess<{ roleId: string; roleName: string; permissionCodes: string[] }>>(
      baseUrl,
      '/api/v1/enterprise/roles',
      {
        method: 'POST',
        headers,
        body: JSON.stringify({
          roleName: '企业自定义招聘角色',
          permissionCodes: [EnterprisePermissionCode.ApplicationView, EnterprisePermissionCode.InterviewView],
        }),
      },
    );
    assert.equal(createdRole.status, 201, JSON.stringify(createdRole.body));
    assert.match(createdRole.body.data.roleId, /^enterprise_custom_[a-f0-9]{32}$/);
    createdRoleCodes.push(createdRole.body.data.roleId);
    assert.deepEqual(createdRole.body.data.permissionCodes, [
      EnterprisePermissionCode.ApplicationView,
      EnterprisePermissionCode.InterviewView,
    ]);
    const roleReadback = await request<ApiSuccess<{ items: Array<{ roleId: string; permissionCodes: string[] }> }>>(
      baseUrl,
      `/api/v1/enterprise/roles?keyword=${createdRole.body.data.roleId}`,
      { headers: bearer(admin.token) },
    );
    assert.equal(roleReadback.status, 200, JSON.stringify(roleReadback.body));
    assert.equal(roleReadback.body.data.items.length, 1);
    assert.equal(roleReadback.body.data.items[0]?.roleId, createdRole.body.data.roleId);
    assert.deepEqual(roleReadback.body.data.items[0]?.permissionCodes, [
      EnterprisePermissionCode.ApplicationView,
      EnterprisePermissionCode.InterviewView,
    ]);
    const clientRoleId = await request<ApiError>(
      baseUrl,
      `/api/v1/enterprise/roles/${createdRole.body.data.roleId}`,
      { method: 'PUT', headers, body: JSON.stringify({ roleId: 'attempted-change', roleName: '更新后的角色名', permissionCodes: [EnterprisePermissionCode.JobView] }) },
    );
    assert.equal(clientRoleId.status, 400);

    const roleUpdated = await request<ApiSuccess<{ roleId: string; roleName: string; permissionCodes: string[] }>>(
      baseUrl,
      `/api/v1/enterprise/roles/${createdRole.body.data.roleId}`,
      { method: 'PUT', headers, body: JSON.stringify({ roleName: '更新后的角色名', permissionCodes: [EnterprisePermissionCode.JobView] }) },
    );
    assert.equal(roleUpdated.status, 200, JSON.stringify(roleUpdated.body));
    assert.equal(roleUpdated.body.data.roleId, createdRole.body.data.roleId);
    assert.equal(roleUpdated.body.data.roleName, '更新后的角色名');
    assert.deepEqual(roleUpdated.body.data.permissionCodes, [EnterprisePermissionCode.JobView]);

    const rolesBeforeInvalidPermission = await prisma.rbacRole.count({ where: { surface: 'enterprise', companyId } });
    const invalidPermission = await request<ApiError>(baseUrl, '/api/v1/enterprise/roles', {
      method: 'POST', headers,
      body: JSON.stringify({ roleName: '非法权限角色', permissionCodes: ['platform:audit:read'] }),
    });
    assert.equal(invalidPermission.status, 400);
    assert.equal(await prisma.rbacRole.count({ where: { surface: 'enterprise', companyId } }), rolesBeforeInvalidPermission);
    assert.equal((await request<ApiError>(baseUrl, '/api/v1/enterprise/roles', { method: 'POST', headers: jsonBearer(denied.token), body: JSON.stringify({ roleName: '无权限角色', permissionCodes: [] }) })).status, 403);
  } finally {
    await prisma.job.deleteMany({ where: { companyId } });
    await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await prisma.rbacRole.deleteMany({ where: { surface: 'enterprise', code: { in: createdRoleCodes } } });
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId } });
    await prisma.file.deleteMany({ where: { ownerId: companyId } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

async function createEnterpriseSession(prisma: PrismaService, baseUrl: string, companyId: string, withAdminRole: boolean) {
  const password = createPasswordHash('EnterpriseTabs2026');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise', accountKey: `enterprise-tabs-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 1_000_000_000)).slice(-10)}`,
      passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId,
    },
  });
  if (withAdminRole) {
    const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: EnterpriseRoleCode.Admin, companyId: null } });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  }
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password: 'EnterpriseTabs2026' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, phone: account.phone, token: login.body.token };
}

function companyBody(overrides: Record<string, unknown> = {}) {
  return {
    companyName: '企业职位合同公司',
    unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
    legalPersonName: '企业负责人', companyNature: '民营企业', industry: '互联网/软件/信息技术',
    registeredAddress: '杭州市西湖区', recruitmentContactName: '招聘联系人', recruitmentContactMobile: '13800000000',
    ...overrides,
  };
}

async function uploadCompanyFile(baseUrl: string, token: string, fileName: string) {
  const prepared = await request<ApiSuccess<{
    fileId: string;
    fileName: string;
    fileUrl: string;
    mimeType?: string;
    fileSize?: number;
    uploadUrl: string;
    uploadToken: string;
  }>>(baseUrl, '/api/v1/enterprise/company/files/logo/prepare', {
    method: 'POST',
    headers: jsonBearer(token),
    body: JSON.stringify({ fileName, mimeType: 'image/png', fileSize: 4 }),
  });
  assert.equal(prepared.status, 201, JSON.stringify(prepared.body));

  const upload = await fetch(`${baseUrl}${prepared.body.data.uploadUrl}`, {
    method: 'POST',
    headers: {
      'content-type': 'image/png',
      'x-upload-token': prepared.body.data.uploadToken,
    },
    body: Buffer.from([137, 80, 78, 71]),
  });
  assert.equal(upload.status, 201);

  return {
    fileId: prepared.body.data.fileId,
    fileName: prepared.body.data.fileName,
    fileUrl: prepared.body.data.fileUrl,
    mimeType: prepared.body.data.mimeType,
    fileSize: prepared.body.data.fileSize,
    uploadToken: prepared.body.data.uploadToken,
  };
}

async function createJobs(prisma: PrismaService, companyId: string) {
  const statuses = [JobStatus.Draft, JobStatus.AuditRejected, JobStatus.PendingAudit, JobStatus.Approved, JobStatus.Offline, JobStatus.Published];
  await prisma.job.createMany({
    data: statuses.map((status, index) => ({
      id: `enterprise-tabs-job-${randomUUID()}`,
      jobGroupId: `enterprise-tabs-group-${randomUUID()}`,
      companyId, companyName: '企业职位合同公司', title: `职位状态-${status}`,
      salaryMode: 'range', salaryMin: 5000, salaryMax: 7000, salaryMonths: 12,
      headcount: 1, experienceRequirement: '不限', educationRequirement: '不限', tags: [], accessibilityTags: [],
      description: '职位描述', province: '浙江省', city: '杭州市', address: '西湖区', latitude: 30.274084, longitude: 120.15507,
      status, submittedAt: status === JobStatus.Draft ? null : new Date(), reviewedAt: [JobStatus.Approved, JobStatus.AuditRejected].includes(status) ? new Date() : null,
      publishedAt: status === JobStatus.Published ? new Date() : null, offlineAt: status === JobStatus.Offline ? new Date() : null,
      latestUpdatedAt: new Date(Date.now() + index),
    })),
  });
}

async function assertJobGroup(baseUrl: string, token: string, group: string, totalItems: number, expectedStatuses: JobStatus[]) {
  const firstPage = await request<ApiSuccess<{ items: Array<{ status: JobStatus }>; pagination: { totalItems: number; totalPages: number } }>>(
    baseUrl,
    `/api/v1/enterprise/jobs?statusGroup=${group}&page=1&pageSize=1`,
    { headers: bearer(token) },
  );
  assert.equal(firstPage.status, 200, JSON.stringify(firstPage.body));
  assert.equal(firstPage.body.data.pagination.totalItems, totalItems);
  assert.equal(firstPage.body.data.pagination.totalPages, totalItems);
  assert.equal(firstPage.body.data.items.length, 1);
  const allItems = await request<ApiSuccess<{ items: Array<{ status: JobStatus }>; pagination: { totalItems: number } }>>(
    baseUrl,
    `/api/v1/enterprise/jobs?statusGroup=${group}&page=1&pageSize=10`,
    { headers: bearer(token) },
  );
  assert.equal(allItems.status, 200, JSON.stringify(allItems.body));
  assert.equal(allItems.body.data.pagination.totalItems, totalItems);
  assert.deepEqual([...new Set(allItems.body.data.items.map((item) => item.status))].sort(), [...expectedStatuses].sort());
}

function bearer(token: string) { return { authorization: `Bearer ${token}` }; }
function jsonBearer(token: string) { return { ...bearer(token), 'content-type': 'application/json' }; }

async function request<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function requestFile(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return {
    status: response.status,
    contentType: response.headers.get('content-type'),
    bytes: Buffer.from(await response.arrayBuffer()),
  };
}

void main().then(() => console.log('enterprise job tabs company size role create PostgreSQL HTTP contract passed'));
