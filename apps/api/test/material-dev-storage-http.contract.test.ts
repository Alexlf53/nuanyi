import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { MaterialAccessController } from '../src/modules/foundation/files/material-access.controller';

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  const userId = `dev-storage-user-${randomUUID()}`;
  const otherUserId = `dev-storage-other-${randomUUID()}`;
  const materialId = `dev-storage-material-${randomUUID()}`;
  const applicationId = `dev-storage-application-${randomUUID()}`;
  const storageDirectory = mkdtempSync(join(tmpdir(), 'nuanyi-dev-material-storage-'));
  const bytes = Buffer.from('controlled-material-bytes');
  const originalMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const originalStorageDirectory = process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR;
  const originalSeedFlag = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR = storageDirectory;
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const first = await createApp();
  let second: Awaited<ReturnType<typeof createApp>> | null = null;
  try {
    const preparedResponse = await fetch(`${first.baseUrl}/api/v1/miniapp/disability-certification/upload-preparations`, {
      method: 'POST',
      headers: { 'content-type': 'application/json', 'x-miniapp-session-user-id': userId },
      body: JSON.stringify({ fileName: 'certificate.png', mimeType: 'image/png', fileSize: bytes.length }),
    });
    assert.equal(preparedResponse.status, 201);
    const prepared = await preparedResponse.json() as { success: true; data: { uploadUrl: string; uploadToken: string; headers: Record<string, string> } };
    assert.equal(prepared.data.headers['x-upload-token'], prepared.data.uploadToken);
    assert.match(prepared.data.uploadToken, /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i);
    assert.equal(prepared.data.uploadToken.includes(userId), false);

    const missingToken = await fetch(`${first.baseUrl}${prepared.data.uploadUrl}`, {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream' },
      body: bytes,
    });
    assert.equal(missingToken.status, 403);
    assert.deepEqual(await missingToken.json(), {
      success: false,
      error: { code: 'MATERIAL_UPLOAD_DEV_TOKEN_INVALID', message: '开发态上传凭证无效' },
    });

    await assert.rejects(
      () => first.app.get(MaterialAccessController).uploadDevMaterial(userId, 'certificate.png', {}, prepared.data.uploadToken),
      (error: unknown) => (error as { getStatus?: () => number }).getStatus?.() === 403,
    );
    await assert.rejects(
      () => first.app.get(MaterialAccessController).uploadDevMaterial(
        userId,
        '..',
        {},
        prepared.data.uploadToken,
        (async function* () { yield bytes; })(),
      ),
      (error: unknown) => (error as { getStatus?: () => number }).getStatus?.() === 403,
    );

    const uploadedResponse = await fetch(`${first.baseUrl}${prepared.data.uploadUrl}`, {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream', 'x-upload-token': prepared.data.uploadToken },
      body: bytes,
    });
    assert.equal(uploadedResponse.status, 201);

    const replayedUpload = await fetch(`${first.baseUrl}${prepared.data.uploadUrl}`, {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream', 'x-upload-token': prepared.data.uploadToken },
      body: Buffer.from('overwritten-material-bytes'),
    });
    assert.equal(replayedUpload.status, 403);
    assert.deepEqual(await replayedUpload.json(), {
      success: false,
      error: { code: 'MATERIAL_UPLOAD_DEV_TOKEN_USED', message: '开发态上传凭证已使用' },
    });

    await first.prisma.disabilityCertificationApplication.create({
      data: {
        id: applicationId,
        auditTaskId: `dev-storage-audit-${randomUUID()}`,
        auditType: 'disability_certification',
        userId,
        applicantName: '材料本人',
        applicantMobile: '13700000000',
        applicantMobileMasked: '137****0000',
        applicantRealName: '材料本人',
        disabilityType: '视力残疾',
        disabilityLevel: '二级',
        certificateNumber: '330106199001011234',
        certificateNumberMasked: '330106********1234',
        status: 'platform_pending',
        submittedAt: new Date(),
        latestUpdatedAt: new Date(),
      },
    });
    await first.prisma.disabilityCertificationMaterial.create({
      data: {
        id: materialId,
        applicationId,
        fileName: 'certificate.png',
        fileUrl: `/materials/dev/${encodeURIComponent(userId)}/certificate.png`,
        mimeType: 'image/png',
        fileSize: bytes.length,
        uploadedAt: new Date(),
      },
    });

    const owner = await fetch(`${first.baseUrl}/api/v1/materials/${materialId}/miniapp`, {
      headers: { 'x-miniapp-session-user-id': userId },
    });
    assert.equal(owner.status, 200);
    assert.deepEqual(Buffer.from(await owner.arrayBuffer()), bytes);

    const crossUser = await fetch(`${first.baseUrl}/api/v1/materials/${materialId}/miniapp`, {
      headers: { 'x-miniapp-session-user-id': otherUserId },
    });
    assert.equal(crossUser.status, 403);
    assert.deepEqual(await crossUser.json(), {
      success: false,
      error: { code: 'MATERIAL_ACCESS_FORBIDDEN', message: '无权访问该材料' },
    });

    const crossCompany = await fetch(`${first.baseUrl}/api/v1/materials/${materialId}/enterprise`, {
      headers: {
        'x-enterprise-session-company-id': `company-${randomUUID()}`,
        'x-enterprise-session-account-id': `account-${randomUUID()}`,
      },
    });
    assert.equal(crossCompany.status, 403);
    assert.deepEqual(await crossCompany.json(), {
      success: false,
      error: { code: 'MATERIAL_ACCESS_FORBIDDEN', message: '无权访问该材料' },
    });

    await first.app.close();
    second = await createApp();
    const afterRestart = await fetch(`${second.baseUrl}/api/v1/materials/${materialId}/miniapp`, {
      headers: { 'x-miniapp-session-user-id': userId },
    });
    assert.equal(afterRestart.status, 200);
    assert.deepEqual(Buffer.from(await afterRestart.arrayBuffer()), bytes);

    const replayedAfterRestart = await fetch(`${second.baseUrl}${prepared.data.uploadUrl}`, {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream', 'x-upload-token': prepared.data.uploadToken },
      body: Buffer.from('overwritten-material-bytes'),
    });
    assert.equal(replayedAfterRestart.status, 403);

    const deleted = await fetch(`${second.baseUrl}/api/v1/materials/uploads/dev`, {
      method: 'DELETE',
      headers: { 'x-upload-token': prepared.data.uploadToken },
    });
    assert.equal(deleted.status, 200);
    const afterDelete = await fetch(`${second.baseUrl}/api/v1/materials/${materialId}/miniapp`, {
      headers: { 'x-miniapp-session-user-id': userId },
    });
    assert.equal(afterDelete.status, 404);
  } finally {
    await second?.prisma.disabilityCertificationMaterial.deleteMany({ where: { id: materialId } });
    await second?.prisma.disabilityCertificationApplication.deleteMany({ where: { id: applicationId } });
    await second?.app.close();
    await first.app.close();
    process.env.NUNYI_API_SESSION_SOURCE_MODE = originalMode;
    process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR = originalStorageDirectory;
    process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = originalSeedFlag;
  }
}

void main().then(() => console.log('material dev storage http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
