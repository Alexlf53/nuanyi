import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiSuccess<T> { success: true; data: T }
interface ApiError { success: false; error: { code: string; message: string } }
interface PreparedFile {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  uploadUrl: string;
  uploadToken: string;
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
  const companyId = `company-upload-integrity-${randomUUID()}`;
  let accountId = '';

  try {
    const session = await createEnterpriseSession(prisma, baseUrl, companyId);
    accountId = session.accountId;
    const unsupported = await request<ApiError>(baseUrl, '/api/v1/enterprise/company/files/logo/prepare', {
      method: 'POST', headers: jsonBearer(session.token), body: JSON.stringify({ fileName: 'logo.gif', mimeType: 'image/gif', fileSize: 4 }),
    });
    assert.equal(unsupported.status, 400, JSON.stringify(unsupported.body));
    assert.equal(unsupported.body.error.code, 'ENTERPRISE_COMPANY_CERTIFICATION_FILE_UNSUPPORTED_TYPE');
    const oversized = await request<ApiError>(baseUrl, '/api/v1/enterprise/company/files/license/prepare', {
      method: 'POST', headers: jsonBearer(session.token), body: JSON.stringify({ fileName: 'license.webp', mimeType: 'image/webp', fileSize: 10 * 1024 * 1024 + 1 }),
    });
    assert.equal(oversized.status, 400, JSON.stringify(oversized.body));
    assert.equal(oversized.body.error.code, 'ENTERPRISE_COMPANY_CERTIFICATION_FILE_TOO_LARGE');
    const logo = await prepare(baseUrl, session.token, 'logo.webp', 'logo', 'image/webp');
    const license = await prepare(baseUrl, session.token, 'license.png', 'license');
    const profile = companyProfile(logo, license);

    const unuploadedProfile = await request<ApiError>(baseUrl, '/api/v1/enterprise/company/profile', {
      method: 'PUT', headers: jsonBearer(session.token), body: JSON.stringify(profile),
    });
    assert.equal(unuploadedProfile.status, 403, JSON.stringify(unuploadedProfile.body));
    assert.equal(unuploadedProfile.body.error.code, 'MATERIAL_UPLOAD_DEV_SCOPE_MISMATCH');
    const unuploadedSubmission = await request<ApiError>(baseUrl, '/api/v1/enterprise/company-onboarding-submissions', {
      method: 'POST', headers: jsonBearer(session.token), body: JSON.stringify(profile),
    });
    assert.equal(unuploadedSubmission.status, 403, JSON.stringify(unuploadedSubmission.body));
    assert.equal(unuploadedSubmission.body.error.code, 'MATERIAL_UPLOAD_DEV_SCOPE_MISMATCH');

    await upload(baseUrl, logo);
    await upload(baseUrl, license);
    const saved = await request<ApiSuccess<{ company: { logoFile: { fileUrl: string }; businessLicenseFile: { fileUrl: string } } }>>(
      baseUrl, '/api/v1/enterprise/company/profile',
      { method: 'PUT', headers: jsonBearer(session.token), body: JSON.stringify(profile) },
    );
    assert.equal(saved.status, 200, JSON.stringify(saved.body));
    assert.equal(saved.body.data.company.logoFile.fileUrl, `/api/v1/materials/${logo.fileId}/company`);
    assert.equal(saved.body.data.company.businessLicenseFile.fileUrl, `/api/v1/materials/${license.fileId}/company`);

    const current = await request<ApiSuccess<{ company: { logoFile: { fileUrl: string }; businessLicenseFile: { fileUrl: string } } }>>(
      baseUrl, '/api/v1/enterprise/company/profile', { headers: bearer(session.token) },
    );
    assert.equal(current.status, 200, JSON.stringify(current.body));
    const image = await fetch(`${baseUrl}${current.body.data.company.logoFile.fileUrl}`, { headers: bearer(session.token) });
    assert.equal(image.status, 200);
    assert.equal(image.headers.get('content-type'), 'image/webp');
    assert.deepEqual(Buffer.from(await image.arrayBuffer()), Buffer.from([82, 73, 70, 70]));

    const resaved = await request<ApiSuccess<{ company: { logoFile: { fileUrl: string }; businessLicenseFile: { fileUrl: string } } }>>(
      baseUrl,
      '/api/v1/enterprise/company/profile',
      {
        method: 'PUT',
        headers: jsonBearer(session.token),
        body: JSON.stringify({ companyShortName: '认证上传完整性' }),
      },
    );
    assert.equal(resaved.status, 200, JSON.stringify(resaved.body));
    const resavedLogo = await fetch(`${baseUrl}${resaved.body.data.company.logoFile.fileUrl}`, { headers: bearer(session.token) });
    const resavedLicense = await fetch(`${baseUrl}${resaved.body.data.company.businessLicenseFile.fileUrl}`, { headers: bearer(session.token) });
    assert.equal(resavedLogo.status, 200);
    assert.equal(resavedLicense.status, 200);

    const submitted = await request<ApiSuccess<{ authStatus: string }>>(baseUrl, '/api/v1/enterprise/company-onboarding-submissions', {
      method: 'POST', headers: jsonBearer(session.token), body: JSON.stringify(profile),
    });
    assert.equal(submitted.status, 201, JSON.stringify(submitted.body));
  } finally {
    if (accountId) {
      await prisma.authSession.deleteMany({ where: { accountId } });
      await prisma.rbacAccountRole.deleteMany({ where: { accountId } });
      await prisma.authAccount.deleteMany({ where: { id: accountId } });
    }
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId } });
    await prisma.file.deleteMany({ where: { ownerId: companyId } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

async function createEnterpriseSession(prisma: PrismaService, baseUrl: string, companyId: string) {
  const password = createPasswordHash('CompanyUpload2026');
  const account = await prisma.authAccount.create({ data: {
    surface: 'enterprise', accountKey: `company-upload-${randomUUID()}`,
    phone: `1${String(Date.now() + Math.floor(Math.random() * 1_000_000_000)).slice(-10)}`,
    passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId,
  } });
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: EnterpriseRoleCode.Admin, companyId: null } });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password: 'CompanyUpload2026' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

async function prepare(baseUrl: string, token: string, fileName: string, kind: 'logo' | 'license', mimeType = 'image/png'): Promise<PreparedFile> {
  const response = await request<ApiSuccess<PreparedFile>>(baseUrl, `/api/v1/enterprise/company/files/${kind}/prepare`, {
    method: 'POST', headers: jsonBearer(token), body: JSON.stringify({ fileName, mimeType, fileSize: 4 }),
  });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  assert.deepEqual(response.body.data.allowedMimeTypes, ['image/jpeg', 'image/png', 'image/webp']);
  assert.equal(response.body.data.maxFileSizeBytes, 10 * 1024 * 1024);
  return response.body.data;
}

async function upload(baseUrl: string, file: PreparedFile): Promise<void> {
  const response = await fetch(`${baseUrl}${file.uploadUrl}`, {
    method: 'POST', headers: { 'content-type': file.mimeType, 'x-upload-token': file.uploadToken }, body: file.mimeType === 'image/webp' ? Buffer.from([82, 73, 70, 70]) : Buffer.from([137, 80, 78, 71]),
  });
  assert.equal(response.status, 201);
}

function companyProfile(logo: PreparedFile, license: PreparedFile) {
  return {
    companyName: '认证上传完整性企业', unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
    legalPersonName: '认证负责人', companyNature: '民营企业', companySize: '20-99人', industry: '互联网/软件/信息技术', registeredAddress: '杭州市西湖区',
    recruitmentContactName: '认证联系人', recruitmentContactMobile: '13800000000',
    logoFilePatch: { action: 'replace', file: fileRef(logo), uploadToken: logo.uploadToken },
    businessLicenseFilePatch: { action: 'replace', file: fileRef(license), uploadToken: license.uploadToken },
  };
}

function fileRef(file: PreparedFile) {
  return { fileId: file.fileId, fileName: file.fileName, fileUrl: file.fileUrl, mimeType: file.mimeType, fileSize: file.fileSize };
}
function bearer(token: string) { return { authorization: `Bearer ${token}` }; }
function jsonBearer(token: string) { return { ...bearer(token), 'content-type': 'application/json' }; }
async function request<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

void main().then(() => console.log('enterprise company certificate upload integrity PostgreSQL HTTP contract passed'));
