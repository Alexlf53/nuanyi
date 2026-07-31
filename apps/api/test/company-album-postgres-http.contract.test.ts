import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiError {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

interface CompanyAlbumItem {
  albumItemId: string;
  fileId: string;
  fileName: string;
  readUrl: string;
  mimeType: string;
  fileSize: number;
  sortOrder: number;
  createdAt: string;
}

const bearerTokensByCompanyId = new Map<string, string>();

function companyHeaders(companyId: string) {
  return {
    authorization: `Bearer ${bearerTokensByCompanyId.get(companyId)}`,
  };
}

function commitBody(file: {
  uploadToken: string;
  fileId: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
}) {
  return {
    uploadToken: file.uploadToken,
    fileId: file.fileId,
    fileName: file.fileName,
    mimeType: file.mimeType,
    fileSize: file.fileSize,
  };
}

function pngBytes(size: number): Buffer {
  const bytes = Buffer.alloc(size);
  Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]).copy(bytes);
  return bytes;
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function createEnterpriseSession(prisma: PrismaService, baseUrl: string, companyId: string): Promise<void> {
  const phone = `1${String(Date.now() + Math.floor(Math.random() * 1_000_000_000)).slice(-10)}`;
  const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({
    where: { surface: 'enterprise', code: EnterpriseRoleCode.EnterpriseAdmin },
  });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `company-album-${companyId}`,
      phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await requestJson<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  bearerTokensByCompanyId.set(companyId, login.body.token);
}

async function prepareAndSubmit(
  baseUrl: string,
  companyId: string,
  fileName: string,
): Promise<CompanyAlbumItem> {
  const prepared = await requestJson<ApiSuccess<{
    fileId: string;
    fileName: string;
    fileUrl: string;
    mimeType: string;
    fileSize: number;
    uploadToken: string;
    uploadUrl: string;
    headers: Record<string, string>;
  }>>(
    baseUrl,
    '/api/v1/enterprise/company/album/prepare',
    {
      method: 'POST',
      headers: { ...companyHeaders(companyId), 'content-type': 'application/json' },
      body: JSON.stringify({ fileName, mimeType: 'image/png', fileSize: 1024 }),
    },
  );
  assert.equal(prepared.status, 201);
  const upload = await fetch(`${baseUrl}${prepared.body.data.uploadUrl}`, {
    method: 'POST',
    headers: { 'content-type': 'application/octet-stream', 'x-upload-token': prepared.body.data.headers['x-upload-token'] },
    body: pngBytes(prepared.body.data.fileSize),
  });
  assert.equal(upload.status, 201);

  const submitted = await requestJson<ApiSuccess<CompanyAlbumItem>>(
    baseUrl,
    '/api/v1/enterprise/company/album',
    {
      method: 'POST',
      headers: { ...companyHeaders(companyId), 'content-type': 'application/json' },
      body: JSON.stringify(commitBody(prepared.body.data)),
    },
  );
  assert.equal(submitted.status, 201);
  return submitted.body.data;
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  const companyId = `company-album-${randomUUID()}`;
  const otherCompanyId = `company-album-other-${randomUUID()}`;
  const originalMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const originalSeedFlag = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const firstRuntime = await createApp();
  let secondRuntime: Awaited<ReturnType<typeof createApp>> | null = null;
  try {
    await createEnterpriseSession(firstRuntime.prisma, firstRuntime.baseUrl, companyId);
    await createEnterpriseSession(firstRuntime.prisma, firstRuntime.baseUrl, otherCompanyId);
    await seedApprovedCompany(firstRuntime.prisma, companyId);
    await seedApprovedCompany(firstRuntime.prisma, otherCompanyId);
    const unauthenticated = await requestJson<ApiError>(
      firstRuntime.baseUrl,
      '/api/v1/enterprise/company/album',
    );
    assert.equal(unauthenticated.status, 401);
    const invalidSession = await requestJson<ApiError>(firstRuntime.baseUrl, '/api/v1/enterprise/company/album', {
      headers: { authorization: 'Bearer unknown-enterprise-session' },
    });
    assert.equal(invalidSession.status, 401);

    const initial = await requestJson<ApiSuccess<{ items: CompanyAlbumItem[] }>>(
      firstRuntime.baseUrl,
      '/api/v1/enterprise/company/album',
      { headers: companyHeaders(companyId) },
    );
    assert.equal(initial.status, 200);
    assert.deepEqual(initial.body.data.items, []);

    const rejectedPreparation = await requestJson<ApiSuccess<{ fileId: string; fileName: string; fileUrl: string; mimeType: string; fileSize: number; uploadToken: string }>>(
      firstRuntime.baseUrl,
      '/api/v1/enterprise/company/album/prepare',
      { method: 'POST', headers: { ...companyHeaders(companyId), 'content-type': 'application/json' }, body: JSON.stringify({ fileName: 'rejected.png', mimeType: 'image/png', fileSize: 1024 }) },
    );
    const beforeRejected = await Promise.all([
      firstRuntime.prisma.companyAlbumItem.count({ where: { companyId } }),
      firstRuntime.prisma.file.count({ where: { ownerId: companyId, purpose: 'company_album' } }),
    ]);
    for (const body of [
      commitBody(rejectedPreparation.body.data),
      { ...commitBody(rejectedPreparation.body.data), fileName: 'forged.png' },
    ]) {
      const rejected = await requestJson<ApiError>(firstRuntime.baseUrl, '/api/v1/enterprise/company/album', {
        method: 'POST', headers: { ...companyHeaders(companyId), 'content-type': 'application/json' }, body: JSON.stringify(body),
      });
      assert.equal([400, 403].includes(rejected.status), true);
      assert.deepEqual(await Promise.all([
        firstRuntime.prisma.companyAlbumItem.count({ where: { companyId } }),
        firstRuntime.prisma.file.count({ where: { ownerId: companyId, purpose: 'company_album' } }),
      ]), beforeRejected);
    }

    const uploadedPreparation = await requestJson<ApiSuccess<{ fileId: string; fileName: string; fileUrl: string; mimeType: string; fileSize: number; uploadToken: string; uploadUrl: string; headers: Record<string, string> }>>(
      firstRuntime.baseUrl,
      '/api/v1/enterprise/company/album/prepare',
      { method: 'POST', headers: { ...companyHeaders(companyId), 'content-type': 'application/json' }, body: JSON.stringify({ fileName: 'validated.png', mimeType: 'image/png', fileSize: 1024 }) },
    );
    const uploaded = uploadedPreparation.body.data;
    const rawUpload = await fetch(`${firstRuntime.baseUrl}${uploaded.uploadUrl}`, {
      method: 'POST', headers: { 'content-type': 'application/octet-stream', 'x-upload-token': uploaded.headers['x-upload-token'] }, body: pngBytes(1024),
    });
    assert.equal(rawUpload.status, 201);
    for (const body of [
      { ...commitBody(uploaded), fileId: 'wrong-file-id' },
      { ...commitBody(uploaded), fileName: 'wrong.png' },
    ]) {
      const rejected = await requestJson<ApiError>(firstRuntime.baseUrl, '/api/v1/enterprise/company/album', {
        method: 'POST', headers: { ...companyHeaders(companyId), 'content-type': 'application/json' }, body: JSON.stringify(body),
      });
      assert.equal([400, 403].includes(rejected.status), true);
      assert.deepEqual(await Promise.all([
        firstRuntime.prisma.companyAlbumItem.count({ where: { companyId } }),
        firstRuntime.prisma.file.count({ where: { ownerId: companyId, purpose: 'company_album' } }),
      ]), beforeRejected);
    }
    const acceptedUploaded = await requestJson<ApiSuccess<CompanyAlbumItem>>(firstRuntime.baseUrl, '/api/v1/enterprise/company/album', {
      method: 'POST', headers: { ...companyHeaders(companyId), 'content-type': 'application/json' }, body: JSON.stringify(commitBody(uploaded)),
    });
    assert.equal(acceptedUploaded.status, 201);
    const cleanupAccepted = await fetch(`${firstRuntime.baseUrl}/api/v1/enterprise/company/album/${acceptedUploaded.body.data.albumItemId}`, {
      method: 'DELETE', headers: companyHeaders(companyId),
    });
    assert.equal(cleanupAccepted.status, 200);

    const first = await prepareAndSubmit(firstRuntime.baseUrl, companyId, 'first.png');
    assert.equal(first.readUrl, `/api/v1/enterprise/company/album/${first.albumItemId}/file`);
    const firstFile = await fetch(`${firstRuntime.baseUrl}${first.readUrl}`, { headers: companyHeaders(companyId) });
    assert.equal(firstFile.status, 200);
    assert.equal(firstFile.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await firstFile.arrayBuffer()), pngBytes(1024));
    const persistedFile = await firstRuntime.prisma.file.findUnique({ where: { id: first.fileId }, select: { publicUrl: true } });
    assert.equal(persistedFile?.publicUrl, `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/album/${encodeURIComponent(first.albumItemId)}/file`);
    const publicFile = await fetch(`${firstRuntime.baseUrl}/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/album/${encodeURIComponent(first.albumItemId)}/file`);
    assert.equal(publicFile.status, 200);
    assert.deepEqual(Buffer.from(await publicFile.arrayBuffer()), pngBytes(1024));
    const second = await prepareAndSubmit(firstRuntime.baseUrl, companyId, 'second.png');

    const listed = await requestJson<ApiSuccess<{ items: CompanyAlbumItem[] }>>(
      firstRuntime.baseUrl,
      '/api/v1/enterprise/company/album',
      { headers: companyHeaders(companyId) },
    );
    assert.deepEqual(listed.body.data.items.map((item) => item.albumItemId), [first.albumItemId, second.albumItemId]);

    const detail = await requestJson<ApiSuccess<CompanyAlbumItem>>(
      firstRuntime.baseUrl,
      `/api/v1/enterprise/company/album/${encodeURIComponent(first.albumItemId)}`,
      { headers: companyHeaders(companyId) },
    );
    assert.equal(detail.status, 200);
    assert.equal(detail.body.data.fileId, first.fileId);

    const forbiddenRequests = [
      requestJson<ApiError>(
        firstRuntime.baseUrl,
        `/api/v1/enterprise/company/album/${encodeURIComponent(first.albumItemId)}`,
        { headers: companyHeaders(otherCompanyId) },
      ),
      requestJson<ApiError>(firstRuntime.baseUrl, first.readUrl, { headers: companyHeaders(otherCompanyId) }),
      requestJson<ApiError>(
        firstRuntime.baseUrl,
        `/api/v1/enterprise/company/album/${encodeURIComponent(first.albumItemId)}`,
        { method: 'DELETE', headers: companyHeaders(otherCompanyId) },
      ),
      requestJson<ApiError>(
        firstRuntime.baseUrl,
        '/api/v1/enterprise/company/album/order',
        {
          method: 'PUT',
          headers: { ...companyHeaders(otherCompanyId), 'content-type': 'application/json' },
          body: JSON.stringify({ albumItemIds: [first.albumItemId, second.albumItemId] }),
        },
      ),
    ];
    for (const result of await Promise.all(forbiddenRequests)) {
      assert.equal(result.status, 403);
      assert.deepEqual(result.body, {
        success: false,
        error: { code: 'COMPANY_ALBUM_FORBIDDEN', message: '无权操作该企业相册图片' },
      });
    }

    const reordered = await requestJson<ApiSuccess<{ items: CompanyAlbumItem[] }>>(
      firstRuntime.baseUrl,
      '/api/v1/enterprise/company/album/order',
      {
        method: 'PUT',
        headers: { ...companyHeaders(companyId), 'content-type': 'application/json' },
        body: JSON.stringify({ albumItemIds: [second.albumItemId, first.albumItemId] }),
      },
    );
    assert.equal(reordered.status, 200);
    assert.deepEqual(reordered.body.data.items.map((item) => item.albumItemId), [second.albumItemId, first.albumItemId]);

    const deleted = await requestJson<ApiSuccess<{ albumItemId: string }>>(
      firstRuntime.baseUrl,
      `/api/v1/enterprise/company/album/${encodeURIComponent(first.albumItemId)}`,
      { method: 'DELETE', headers: companyHeaders(companyId) },
    );
    assert.equal(deleted.status, 200);
    assert.equal(deleted.body.data.albumItemId, first.albumItemId);
    const deletedFile = await fetch(`${firstRuntime.baseUrl}${first.readUrl}`, { headers: companyHeaders(companyId) });
    assert.equal(deletedFile.status, 404);

    const afterDelete = await requestJson<ApiSuccess<{ items: CompanyAlbumItem[] }>>(
      firstRuntime.baseUrl,
      '/api/v1/enterprise/company/album',
      { headers: companyHeaders(companyId) },
    );
    assert.deepEqual(afterDelete.body.data.items.map((item) => item.albumItemId), [second.albumItemId]);

    await firstRuntime.app.close();
    secondRuntime = await createApp();
    const afterRestart = await requestJson<ApiSuccess<{ items: CompanyAlbumItem[] }>>(
      secondRuntime.baseUrl,
      '/api/v1/enterprise/company/album',
      { headers: companyHeaders(companyId) },
    );
    assert.deepEqual(afterRestart.body.data.items.map((item) => item.albumItemId), [second.albumItemId]);
  } finally {
    const prisma = secondRuntime?.prisma ?? firstRuntime.prisma;
    const companyIds = [companyId, otherCompanyId];
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: companyIds } } });
    await prisma.companyAlbumItem.deleteMany({ where: { companyId: { in: companyIds } } });
    await prisma.file.deleteMany({ where: { ownerId: { in: companyIds }, purpose: 'company_album' } });
    await prisma.authSession.deleteMany({ where: { companyId: { in: companyIds } } });
    const accounts = await prisma.authAccount.findMany({ where: { companyId: { in: companyIds } }, select: { id: true } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accounts.map((account) => account.id) } } });
    await prisma.authAccount.deleteMany({ where: { companyId: { in: companyIds } } });
    bearerTokensByCompanyId.clear();
    await secondRuntime?.app.close();
    await firstRuntime.app.close();
    process.env.NUNYI_API_SESSION_SOURCE_MODE = originalMode;
    process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = originalSeedFlag;
  }
}

async function seedApprovedCompany(prisma: PrismaService, companyId: string): Promise<void> {
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `company-album-onboarding-${companyId}`,
      auditType: 'company_onboarding',
      companyId,
      adminMobile: '13812345678',
      companyName: '企业相册合同企业',
      unifiedSocialCreditCode: `credit-${randomUUID()}`,
      legalPersonName: '负责人',
      companyNature: 'private',
      industry: 'internet',
      registeredAddress: '杭州',
      accessibilityTags: [],
      recruitmentContactName: '招聘负责人',
      recruitmentContactMobile: '13812345678',
      companyBenefits: [],
      authStatus: 'approved',
      status: 'approved',
      submittedAt: now,
      latestUpdatedAt: now,
      uniqueKey: `company-album-${companyId}`,
    },
  });
}

void main().then(() => {
  console.log('company album postgres http contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
