import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import type { Prisma } from '@prisma/client';
import {
  EnterprisePermissionCode,
  PlatformPermissionCode,
} from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type ApiSuccess<T> = { success: true; data: T };
type ApiError = { success: false; error: { code: string; message: string } };
type UploadPreparation = {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  uploadToken: string;
  uploadUrl: string;
  headers: Record<string, string>;
};
type DisabilityAuditList = { items: Array<{ auditTaskId: string; applicant: { realName?: string } }> };
type DisabilityAuditDetail = { applicant: { realName?: string } };

const png = Buffer.from([137, 80, 78, 71]);

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function bearer(token: string) { return { authorization: `Bearer ${token}` }; }
function jsonBearer(token: string) { return { ...bearer(token), 'content-type': 'application/json' }; }

async function login(
  prisma: PrismaService,
  baseUrl: string,
  input: { surface: 'admin' | 'enterprise' | 'miniapp'; phone: string; companyId?: string; userId?: string; roleId?: string },
) {
  const password = createPasswordHash('AuditMaterial2026');
  const account = await prisma.authAccount.create({
    data: {
      surface: input.surface,
      accountKey: `audit-material-${input.surface}-${randomUUID()}`,
      phone: input.phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId: input.companyId,
      userId: input.userId,
    },
  });
  if (input.roleId) await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: input.roleId } });
  const result = await request<{ token: string }>(baseUrl, `/api/v1/${input.surface}/auth/login/password`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify(input.surface === 'admin'
      ? { credential: input.phone, password: 'AuditMaterial2026' }
      : { phone: input.phone, password: 'AuditMaterial2026' }),
  });
  assert.equal(result.status, 201, JSON.stringify(result.body));
  return { accountId: account.id, token: result.body.token };
}

async function prepareAndUpload(
  baseUrl: string,
  path: string,
  token: string,
  body: Record<string, unknown>,
): Promise<UploadPreparation> {
  const prepared = await request<ApiSuccess<UploadPreparation>>(baseUrl, path, {
    method: 'POST', headers: jsonBearer(token), body: JSON.stringify(body),
  });
  assert.equal(prepared.status, 201, JSON.stringify(prepared.body));
  const uploaded = await fetch(`${baseUrl}${prepared.body.data.uploadUrl}`, {
    method: 'POST',
    headers: { 'content-type': 'image/png', 'x-upload-token': prepared.body.data.headers['x-upload-token'] },
    body: png,
  });
  assert.equal(uploaded.status, 201);
  return prepared.body.data;
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR = `/tmp/nuanyi-empty-material-directory-${randomUUID()}`;
  let app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  let baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const suffix = randomUUID();
  const companyId = `audit-material-company-${suffix}`;
  const userId = `audit-material-user-${suffix}`;
  const accountIds: string[] = [];
  const createdRoleIds: string[] = [];
  const createdPermissionCodes: string[] = [];

  try {
    const permissions = [
      [EnterprisePermissionCode.CompanyEdit, 'enterprise'],
      [PlatformPermissionCode.AuditRead, 'platform'],
    ] as const;
    for (const [code, surface] of permissions) {
      if (!await prisma.rbacPermission.findUnique({ where: { code } })) {
        await prisma.rbacPermission.create({ data: { code, surface, name: code, type: 'button', description: '审核材料访问合同夹具' } });
        createdPermissionCodes.push(code);
      }
    }
    const enterpriseRole = await prisma.rbacRole.create({
      data: {
        id: `audit-material-enterprise-role-${suffix}`,
        surface: 'enterprise', code: `audit_material_enterprise_${suffix}`, name: '审核材料企业夹具',
        rolePermissions: { create: [{ permissionCode: EnterprisePermissionCode.CompanyEdit }] },
      },
    });
    const adminRole = await prisma.rbacRole.create({
      data: {
        id: `audit-material-admin-role-${suffix}`,
        surface: 'platform', code: `audit_material_admin_${suffix}`, name: '审核材料管理员夹具',
        rolePermissions: { create: [{ permissionCode: PlatformPermissionCode.AuditRead }] },
      },
    });
    createdRoleIds.push(enterpriseRole.id, adminRole.id);

    const phoneSuffix = String(Date.now()).slice(-8);
    const enterprise = await login(prisma, baseUrl, { surface: 'enterprise', phone: `138${phoneSuffix}`, companyId, roleId: enterpriseRole.id });
    const admin = await login(prisma, baseUrl, { surface: 'admin', phone: `139${phoneSuffix}`, roleId: adminRole.id });
    const deniedAdmin = await login(prisma, baseUrl, { surface: 'admin', phone: `137${phoneSuffix}` });
    const miniapp = await login(prisma, baseUrl, { surface: 'miniapp', phone: `136${phoneSuffix}`, userId });
    accountIds.push(enterprise.accountId, admin.accountId, deniedAdmin.accountId, miniapp.accountId);
    await prisma.candidateProfile.create({
      data: {
        userId,
        resume: createCandidateResume(userId, `136${phoneSuffix}`, '残疾认证真实姓名'),
      },
    });

    const logo = await prepareAndUpload(baseUrl, '/api/v1/enterprise/company/files/logo/prepare', enterprise.token, {
      fileName: 'logo.png', mimeType: 'image/png', fileSize: png.length,
    });
    const license = await prepareAndUpload(baseUrl, '/api/v1/enterprise/company/files/license/prepare', enterprise.token, {
      fileName: 'license.png', mimeType: 'image/png', fileSize: png.length,
    });
    const companySubmission = await request<ApiSuccess<{ auditTaskId: string }>>(baseUrl, '/api/v1/enterprise/company-onboarding-submissions', {
      method: 'POST',
      headers: jsonBearer(enterprise.token),
      body: JSON.stringify({
        companyName: '审核材料关联企业', unifiedSocialCreditCode: `91330100${suffix.replace(/-/g, '').slice(0, 10)}`,
        legalPersonName: '负责人', companyNature: '民营企业', companySize: '20-99人', industry: '互联网/软件/信息技术',
        registeredAddress: '杭州市西湖区', recruitmentContactName: '联系人', recruitmentContactMobile: '13800000000',
        logoFilePatch: { action: 'replace', file: fileRef(logo), uploadToken: logo.uploadToken },
        businessLicenseFilePatch: { action: 'replace', file: fileRef(license), uploadToken: license.uploadToken },
      }),
    });
    assert.equal(companySubmission.status, 201, JSON.stringify(companySubmission.body));
    const companyTask = await prisma.companyOnboardingAuditTask.findUniqueOrThrow({ where: { id: companySubmission.body.data.auditTaskId } });
    assert.equal(companyTask.logoFileId, logo.fileId);
    assert.equal(companyTask.businessLicenseFileId, license.fileId);

    const front = await prepareAndUpload(baseUrl, '/api/v1/miniapp/disability-certification/upload-preparations', miniapp.token, {
      materialType: 'certificate_front', fileName: 'front.png', mimeType: 'image/png', fileSize: png.length,
    });
    const back = await prepareAndUpload(baseUrl, '/api/v1/miniapp/disability-certification/upload-preparations', miniapp.token, {
      materialType: 'certificate_back', fileName: 'back.png', mimeType: 'image/png', fileSize: png.length,
    });
    for (const [materialType, file] of [['certificate_front', front], ['certificate_back', back]] as const) {
      const committed = await request<ApiSuccess<unknown>>(baseUrl, '/api/v1/miniapp/disability-certification/materials', {
        method: 'POST', headers: jsonBearer(miniapp.token),
        body: JSON.stringify({ materialType, fileId: file.fileId, fileName: file.fileName, mimeType: file.mimeType, fileSize: file.fileSize, uploadToken: file.uploadToken }),
      });
      assert.equal(committed.status, 201, JSON.stringify(committed.body));
    }
    const disability = await request<ApiSuccess<{ certification: { auditTaskId: string; materials: Array<{ fileId: string }> } }>>(baseUrl, '/api/v1/miniapp/disability-certification/submissions', {
      method: 'POST', headers: jsonBearer(miniapp.token),
      body: JSON.stringify({ disabilityType: '肢体残疾', disabilityLevel: '三级', certificateNumber: '330106199001011234' }),
    });
    assert.equal(disability.status, 201, JSON.stringify(disability.body));

    await app.close();
    process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR = `/tmp/nuanyi-empty-material-directory-${randomUUID()}`;
    app = await NestFactory.create(AppModule, { logger: false });
    app.setGlobalPrefix('api/v1');
    await app.listen(0, '127.0.0.1');
    baseUrl = await app.getUrl();

    const anonymousCompanyRead = await fetch(`${baseUrl}/api/v1/materials/${logo.fileId}/admin`);
    assert.equal(anonymousCompanyRead.status, 401);
    for (const fileId of [logo.fileId, license.fileId]) {
      const image = await fetch(`${baseUrl}/api/v1/materials/${fileId}/admin`, { headers: bearer(admin.token) });
      assert.equal(image.status, 200);
      assert.equal(image.headers.get('content-type'), 'image/png');
      assert.deepEqual(Buffer.from(await image.arrayBuffer()), png);
    }
    const deniedCompanyRead = await request<ApiError>(baseUrl, `/api/v1/materials/${logo.fileId}/admin`, { headers: bearer(deniedAdmin.token) });
    assert.equal(deniedCompanyRead.status, 403);

    const anonymousDisabilityAudit = await request<ApiError>(baseUrl, `/api/v1/admin/disability-certification-audit-tasks/${disability.body.data.certification.auditTaskId}`);
    assert.equal(anonymousDisabilityAudit.status, 401);
    const deniedDisabilityAudit = await request<ApiError>(baseUrl, `/api/v1/admin/disability-certification-audit-tasks/${disability.body.data.certification.auditTaskId}`, { headers: bearer(deniedAdmin.token) });
    assert.equal(deniedDisabilityAudit.status, 403);
    const disabilityAuditList = await request<ApiSuccess<{ items: Array<{ auditTaskId: string; materials: Array<{ fileId: string; materialType?: string }> }> }>>(baseUrl, '/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20', { headers: bearer(admin.token) });
    assert.equal(disabilityAuditList.status, 200, JSON.stringify(disabilityAuditList.body));
    const listedDisability = disabilityAuditList.body.data.items.find((item) => item.auditTaskId === disability.body.data.certification.auditTaskId);
    assert.deepEqual(
      listedDisability?.materials.map((material) => material.fileId).sort(),
      [front.fileId, back.fileId].sort(),
    );
    const disabilityAudit = await request<ApiSuccess<{ materials: Array<{ fileId: string; materialType?: string; fileName: string }> }>>(baseUrl, `/api/v1/admin/disability-certification-audit-tasks/${disability.body.data.certification.auditTaskId}`, { headers: bearer(admin.token) });
    assert.equal(disabilityAudit.status, 200, JSON.stringify(disabilityAudit.body));
    assert.deepEqual(
      disabilityAudit.body.data.materials.map((material) => material.fileId).sort(),
      [front.fileId, back.fileId].sort(),
    );
    assert.equal(
      disabilityAudit.body.data.materials.every((material) => !('materialId' in material)),
      true,
    );

    const orphan = await prisma.file.create({
      data: { id: `audit-material-orphan-${suffix}`, fileName: 'orphan.png', mimeType: 'image/png', fileSize: png.length, publicUrl: '/materials/dev/orphan/orphan.png', ownerType: 'company', ownerId: companyId, purpose: 'company_logo' },
    });
    const orphanRead = await request<ApiError>(baseUrl, `/api/v1/materials/${orphan.id}/admin`, { headers: bearer(admin.token) });
    assert.equal(orphanRead.status, 403);
    assert.equal(orphanRead.body.error.code, 'MATERIAL_ACCESS_FORBIDDEN');

    for (const material of disabilityAudit.body.data.materials) {
      const disabilityImage = await fetch(`${baseUrl}/api/v1/materials/${material.fileId}/admin`, { headers: bearer(admin.token) });
      assert.equal(disabilityImage.status, 200);
      assert.equal(disabilityImage.headers.get('content-type'), 'image/png');
      assert.deepEqual(Buffer.from(await disabilityImage.arrayBuffer()), png);
    }

    await prisma.disabilityCertificationApplication.update({
      where: { auditTaskId: disability.body.data.certification.auditTaskId },
      data: { status: 'rejected', rejectReason: '请重新确认认证人资料' },
    });
    await prisma.candidateProfile.update({
      where: { userId },
      data: { resume: createCandidateResume(userId, `136${phoneSuffix}`, '残疾认证重提姓名') },
    });
    const resubmittedDisability = await request<ApiSuccess<{ certification: { auditTaskId: string } }>>(baseUrl, '/api/v1/miniapp/disability-certification/submissions', {
      method: 'POST',
      headers: jsonBearer(miniapp.token),
      body: JSON.stringify({ disabilityType: '肢体残疾', disabilityLevel: '三级', certificateNumber: '330106199001011234' }),
    });
    assert.equal(resubmittedDisability.status, 201, JSON.stringify(resubmittedDisability.body));
    assert.equal(resubmittedDisability.body.data.certification.auditTaskId, disability.body.data.certification.auditTaskId);

    const resubmittedDisabilityAuditList = await request<ApiSuccess<DisabilityAuditList>>(baseUrl, '/api/v1/admin/disability-certification-audit-tasks?page=1&pageSize=20', { headers: bearer(admin.token) });
    assert.equal(resubmittedDisabilityAuditList.status, 200, JSON.stringify(resubmittedDisabilityAuditList.body));
    const resubmittedDisabilityAudit = resubmittedDisabilityAuditList.body.data.items.find((item) => item.auditTaskId === disability.body.data.certification.auditTaskId);
    assert.ok(resubmittedDisabilityAudit);
    assert.equal(resubmittedDisabilityAudit.applicant.realName, '残疾认证重提姓名');
    const disabilityAuditDetail = await request<ApiSuccess<DisabilityAuditDetail>>(baseUrl, `/api/v1/admin/disability-certification-audit-tasks/${disability.body.data.certification.auditTaskId}`, { headers: bearer(admin.token) });
    assert.equal(disabilityAuditDetail.status, 200, JSON.stringify(disabilityAuditDetail.body));
    assert.equal(disabilityAuditDetail.body.data.applicant.realName, '残疾认证重提姓名');

    const deleted = await request<ApiSuccess<{ deleted: true }>>(baseUrl, '/api/v1/materials/uploads/dev', {
      method: 'DELETE', headers: { 'x-upload-token': license.uploadToken },
    });
    assert.equal(deleted.status, 200);
    const deletedLicense = await request<ApiError>(baseUrl, `/api/v1/materials/${license.fileId}/admin`, { headers: bearer(admin.token) });
    assert.equal(deletedLicense.status, 404);
    const retainedLogo = await fetch(`${baseUrl}/api/v1/materials/${logo.fileId}/admin`, { headers: bearer(admin.token) });
    assert.equal(retainedLogo.status, 200);
    assert.deepEqual(Buffer.from(await retainedLogo.arrayBuffer()), png);
  } finally {
    const uploadFileIds = (await prisma.devMaterialUploadSession.findMany({
      where: { userId: { in: [companyId, userId] } },
      select: { fileId: true },
    })).map((session) => session.fileId);
    await prisma.disabilityCertificationMaterialDraftSession.deleteMany({ where: { userId } });
    await prisma.disabilityCertificationMaterialDraft.deleteMany({ where: { userId } });
    await prisma.disabilityCertificationMaterial.deleteMany({ where: { application: { userId } } });
    await prisma.disabilityCertificationStatusHistory.deleteMany({ where: { application: { userId } } });
    await prisma.disabilityCertificationOperationLog.deleteMany({ where: { application: { userId } } });
    await prisma.disabilityCertificationApplication.deleteMany({ where: { userId } });
    await prisma.candidateProfile.deleteMany({ where: { userId } });
    const companyTaskIds = (await prisma.companyOnboardingAuditTask.findMany({ where: { companyId }, select: { id: true } })).map((task) => task.id);
    await prisma.companyOnboardingOperationLog.deleteMany({ where: { auditTaskId: { in: companyTaskIds } } });
    await prisma.companyOnboardingAuditHistory.deleteMany({ where: { auditTaskId: { in: companyTaskIds } } });
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId } });
    await prisma.file.deleteMany({ where: { OR: [{ ownerId: companyId }, { ownerId: userId }] } });
    await prisma.materialContent.deleteMany({ where: { fileId: { in: uploadFileIds } } });
    await prisma.devMaterialUploadSession.deleteMany({ where: { userId: { in: [companyId, userId] } } });
    await prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await prisma.rbacRole.deleteMany({ where: { id: { in: createdRoleIds } } });
    await prisma.rbacPermission.deleteMany({ where: { code: { in: createdPermissionCodes } } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
    delete process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR;
  }
}

function fileRef(file: UploadPreparation) {
  return { fileId: file.fileId, fileName: file.fileName, fileUrl: file.fileUrl, mimeType: file.mimeType, fileSize: file.fileSize };
}

function createCandidateResume(userId: string, mobile: string, realName: string): Prisma.InputJsonObject {
  return {
    userId,
    basicInfo: { name: realName, mobile },
  };
}

void main().then(() => console.log('audit material access binding PostgreSQL HTTP contract passed'));
