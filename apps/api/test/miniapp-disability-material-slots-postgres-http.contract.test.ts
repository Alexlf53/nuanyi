import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import type { Prisma } from '@prisma/client';
import sharp from 'sharp';
import { materialUploadErrorCodes } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type ApiSuccess<T> = { success: true; data: T };
type ApiError = { success: false; error: { code: string; message: string } };
type Preparation = { fileId: string; fileName: string; mimeType: string; fileSize: number; uploadToken: string; uploadUrl: string; headers: Record<string, string> };
type Material = { fileId: string; materialType?: string; fileName: string; mimeType?: string; fileSize?: number; uploadedAt: string; thumbnail128Url?: string; thumbnail256Url?: string };
type Current = { status: string; auditTaskId?: string | null; materials: Material[]; statusHistory: Array<{ toStatus: string }> };

let pngBytes: Buffer;
let jpegBytes: Buffer;
const webpBytes = Buffer.from([82, 73, 70, 70, 4, 0, 0, 0, 87, 69, 66, 80]);
const pdfBytes = Buffer.from('%PDF-1.7');

function assertPublicMaterial(material: Material) {
  assert.deepEqual(Object.keys(material).sort(), ['fileId', 'fileName', 'fileSize', 'materialType', 'mimeType', 'thumbnail128Url', 'thumbnail256Url', 'uploadedAt']);
  assert.equal(material.thumbnail128Url, `/api/v1/miniapp/disability-certification/materials/${encodeURIComponent(material.fileId)}/thumbnail/128`);
  assert.equal(material.thumbnail256Url, `/api/v1/miniapp/disability-certification/materials/${encodeURIComponent(material.fileId)}/thumbnail/256`);
}

async function boot() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function headers(token: string) { return { authorization: `Bearer ${token}`, 'content-type': 'application/json' }; }

async function createSession(prisma: PrismaService, baseUrl: string, userId: string, phone: string) {
  const password = createPasswordHash('MaterialPass2026');
  const account = await prisma.authAccount.create({ data: { surface: 'miniapp', accountKey: `miniapp-material-${userId}`, phone, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', userId } });
  const login = await request<{ token: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone, password: 'MaterialPass2026' }) });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

function createCandidateResume(userId: string, mobile: string): Prisma.InputJsonObject {
  return {
    resumeId: `resume-${userId}`,
    userId,
    basicInfo: { name: '残疾认证申请人', mobile },
    disabilityInfo: {},
    jobExpectations: [],
    experienceSummary: { skills: [], educationExperiences: [], workExperiences: [] },
    accessibilityTags: [],
    attachments: [],
    completenessScore: 0,
    missingRequiredFields: [],
    updatedAt: '2026-07-31T00:00:00.000Z',
  };
}

async function uploadAndCommit(baseUrl: string, token: string, materialType: string, fileName: string, mimeType: string, replaceFileId?: string) {
  const bytes = bytesForMimeType(mimeType);
  const prepared = await request<ApiSuccess<Preparation>>(baseUrl, '/api/v1/miniapp/disability-certification/upload-preparations', { method: 'POST', headers: headers(token), body: JSON.stringify({ materialType, fileName, mimeType, fileSize: bytes.length }) });
  assert.equal(prepared.status, 201, JSON.stringify(prepared.body));
  const uploaded = await fetch(`${baseUrl}${prepared.body.data.uploadUrl}`, { method: 'POST', headers: { 'content-type': 'application/octet-stream', 'x-upload-token': prepared.body.data.headers['x-upload-token'] }, body: bytes });
  assert.equal(uploaded.status, 201);
  return request<ApiSuccess<Current>>(baseUrl, '/api/v1/miniapp/disability-certification/materials', {
    method: 'POST', headers: headers(token), body: JSON.stringify({ materialType, fileId: prepared.body.data.fileId, fileName, mimeType, fileSize: bytes.length, uploadToken: prepared.body.data.uploadToken, replaceFileId }),
  });
}

async function main() {
  pngBytes = await sharp({ create: { width: 1, height: 1, channels: 4, background: 'white' } }).png().toBuffer();
  jpegBytes = await sharp({ create: { width: 1, height: 1, channels: 3, background: 'white' } }).jpeg().toBuffer();
  const suffix = randomUUID();
  const userA = `miniapp-material-a-${suffix}`;
  const userB = `miniapp-material-b-${suffix}`;
  const phoneBase = String(Date.now()).slice(-9);
  let first = await boot();
  let second: Awaited<ReturnType<typeof boot>> | undefined;
  try {
    const sessionA = await createSession(first.prisma, first.baseUrl, userA, `16${phoneBase}`);
    const sessionB = await createSession(first.prisma, first.baseUrl, userB, `18${phoneBase}`);
    await first.prisma.candidateProfile.create({
      data: { userId: userA, resume: createCandidateResume(userA, `16${phoneBase}`) },
    });
    const anonymous = await request<ApiError>(first.baseUrl, '/api/v1/miniapp/disability-certification/materials', { method: 'POST', headers: { 'content-type': 'application/json' }, body: '{}' });
    assert.equal(anonymous.status, 401);

    for (const body of [
      { materialType: 'certificate_front', fileName: 'front.pdf', mimeType: 'application/pdf', fileSize: 1 },
      { materialType: 'certificate_back', fileName: 'back.webp', mimeType: 'image/webp', fileSize: webpBytes.length },
      { materialType: 'supplementary', fileName: 'bad.gif', mimeType: 'image/gif', fileSize: 1 },
      { materialType: 'certificate_back', fileName: 'large.png', mimeType: 'image/png', fileSize: 10 * 1024 * 1024 + 1 },
    ]) {
      const invalid = await request<ApiError>(first.baseUrl, '/api/v1/miniapp/disability-certification/upload-preparations', { method: 'POST', headers: headers(sessionA.token), body: JSON.stringify(body) });
      assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
    }

    const frontPreparation = await request<ApiSuccess<Preparation>>(first.baseUrl, '/api/v1/miniapp/disability-certification/upload-preparations', {
      method: 'POST', headers: headers(sessionA.token), body: JSON.stringify({ materialType: 'certificate_front', fileName: 'front.png', mimeType: 'image/png', fileSize: pdfBytes.length }),
    });
    assert.equal(frontPreparation.status, 201, JSON.stringify(frontPreparation.body));
    assert.deepEqual(frontPreparation.body.data.allowedMimeTypes, ['image/jpeg', 'image/png']);
    const supplementaryPreparation = await request<ApiSuccess<Preparation>>(first.baseUrl, '/api/v1/miniapp/disability-certification/upload-preparations', {
      method: 'POST', headers: headers(sessionA.token), body: JSON.stringify({ materialType: 'supplementary', fileName: 'extra.pdf', mimeType: 'application/pdf', fileSize: pdfBytes.length }),
    });
    assert.equal(supplementaryPreparation.status, 201, JSON.stringify(supplementaryPreparation.body));
    assert.deepEqual(supplementaryPreparation.body.data.allowedMimeTypes, ['image/jpeg', 'image/png', 'application/pdf']);
    assert.equal(supplementaryPreparation.body.data.maxFileSizeBytes, 10 * 1024 * 1024);
    const forgedUpload = await fetch(`${first.baseUrl}${frontPreparation.body.data.uploadUrl}`, {
      method: 'POST', headers: { 'content-type': 'application/octet-stream', 'x-upload-token': frontPreparation.body.data.headers['x-upload-token'] }, body: pdfBytes,
    });
    assert.equal(forgedUpload.status, 400);
    const forgedBody: ApiError = await forgedUpload.json();
    assert.equal(forgedBody.error.code, materialUploadErrorCodes.FileTypeMismatch);
    assert.equal(forgedBody.error.message, '上传文件类型与声明不一致');

    const front = await uploadAndCommit(first.baseUrl, sessionA.token, 'certificate_front', 'front-one.png', 'image/png');
    assert.equal(front.status, 201, JSON.stringify(front.body));
    assert.equal(front.body.data.materials.filter((item) => item.materialType === 'certificate_front').length, 1);
    assertPublicMaterial(front.body.data.materials[0]!);
    const firstFrontId = front.body.data.materials.find((item) => item.materialType === 'certificate_front')!.fileId;
    const draftOwnerRead = await fetch(`${first.baseUrl}/api/v1/materials/${firstFrontId}/miniapp`, { headers: headers(sessionA.token) });
    assert.equal(draftOwnerRead.status, 200);
    assert.deepEqual(Buffer.from(await draftOwnerRead.arrayBuffer()), pngBytes);
    const draftAnonymousRead = await request<ApiError>(first.baseUrl, `/api/v1/materials/${firstFrontId}/miniapp`);
    assert.equal(draftAnonymousRead.status, 401, JSON.stringify(draftAnonymousRead.body));
    const draftCrossRead = await request<ApiError>(first.baseUrl, `/api/v1/materials/${firstFrontId}/miniapp`, { headers: headers(sessionB.token) });
    assert.equal(draftCrossRead.status, 403, JSON.stringify(draftCrossRead.body));
    const replaced = await uploadAndCommit(first.baseUrl, sessionA.token, 'certificate_front', 'front-two.png', 'image/png');
    assert.equal(replaced.status, 201, JSON.stringify(replaced.body));
    assert.equal(replaced.body.data.materials.filter((item) => item.materialType === 'certificate_front').length, 1);
    assert.equal(replaced.body.data.materials.some((item) => item.fileId === firstFrontId), false);
    const back = await uploadAndCommit(first.baseUrl, sessionA.token, 'certificate_back', 'back.png', 'image/png');
    assert.equal(back.status, 201, JSON.stringify(back.body));
    const firstSupplementary = await uploadAndCommit(first.baseUrl, sessionA.token, 'supplementary', 'extra-1.pdf', 'application/pdf');
    assert.equal(firstSupplementary.status, 201, JSON.stringify(firstSupplementary.body));
    const supplementaryId = firstSupplementary.body.data.materials.find((item) => item.materialType === 'supplementary')!.fileId;
    let removableSupplementaryId = '';
    for (let index = 2; index <= 5; index += 1) {
      const committed = await uploadAndCommit(first.baseUrl, sessionA.token, 'supplementary', `extra-${index}.png`, 'image/png');
      assert.equal(committed.status, 201, JSON.stringify(committed.body));
      if (index === 2) removableSupplementaryId = committed.body.data.materials.find((item) => item.fileName === 'extra-2.png')!.fileId;
    }
    const overLimit = await uploadAndCommit(first.baseUrl, sessionA.token, 'supplementary', 'extra-6.png', 'image/png');
    assert.equal(overLimit.status, 400, JSON.stringify(overLimit.body));

    const deleted = await request<ApiSuccess<Current>>(first.baseUrl, `/api/v1/miniapp/disability-certification/materials/${removableSupplementaryId}`, { method: 'DELETE', headers: headers(sessionA.token) });
    assert.equal(deleted.status, 200, JSON.stringify(deleted.body));
    assert.equal(deleted.body.data.materials.some((item) => item.fileId === removableSupplementaryId), false);
    const deletedDraftRead = await request<ApiError>(first.baseUrl, `/api/v1/materials/${removableSupplementaryId}/miniapp`, { headers: headers(sessionA.token) });
    assert.equal(deletedDraftRead.status, 404, JSON.stringify(deletedDraftRead.body));
    const crossDelete = await request<ApiError>(first.baseUrl, `/api/v1/miniapp/disability-certification/materials/${replaced.body.data.materials[0]!.fileId}`, { method: 'DELETE', headers: headers(sessionB.token) });
    assert.equal(crossDelete.status, 400, JSON.stringify(crossDelete.body));

    const submitted = await request<ApiSuccess<{ certification: Current }>>(first.baseUrl, '/api/v1/miniapp/disability-certification/submissions', { method: 'POST', headers: headers(sessionA.token), body: JSON.stringify({ disabilityType: '肢体残疾', disabilityLevel: '三级', certificateNumber: '330106199001011234', materials: [] }) });
    assert.equal(submitted.status, 201, JSON.stringify(submitted.body));
    assert.equal(submitted.body.data.certification.materials.filter((item) => item.materialType === 'certificate_front').length, 1);
    assert.equal(submitted.body.data.certification.materials.filter((item) => item.materialType === 'certificate_back').length, 1);
    assert.equal(submitted.body.data.certification.materials.filter((item) => item.materialType === 'supplementary').length, 4);
    const officialFileId = submitted.body.data.certification.materials.find((item) => item.materialType === 'certificate_front')!.fileId;
    const officialPdfFileId = submitted.body.data.certification.materials.find((item) => item.fileId === supplementaryId)!.fileId;
    const ownRead = await fetch(`${first.baseUrl}/api/v1/materials/${officialFileId}/miniapp`, { headers: headers(sessionA.token) });
    assert.equal(ownRead.status, 200);
    assert.deepEqual(Buffer.from(await ownRead.arrayBuffer()), pngBytes);
    const anonymousRead = await request<ApiError>(first.baseUrl, `/api/v1/materials/${officialFileId}/miniapp`);
    assert.equal(anonymousRead.status, 401, JSON.stringify(anonymousRead.body));
    const crossRead = await request<ApiError>(first.baseUrl, `/api/v1/materials/${officialFileId}/miniapp`, { headers: headers(sessionB.token) });
    assert.equal(crossRead.status, 403, JSON.stringify(crossRead.body));

    await first.prisma.disabilityCertificationApplication.update({
      where: { auditTaskId: submitted.body.data.certification.auditTaskId! },
      data: { status: 'approved', reviewedAt: new Date() },
    });
    const approved = await request<ApiSuccess<Current>>(first.baseUrl, '/api/v1/miniapp/disability-certification/current', { headers: headers(sessionA.token) });
    assert.equal(approved.status, 200, JSON.stringify(approved.body));
    assert.equal(approved.body.data.status, 'approved');
    assert.equal(approved.body.data.materials.length, 6);
    assert.equal(approved.body.data.statusHistory.at(-1)?.toStatus, 'platform_pending');

    await first.prisma.materialThumbnail.deleteMany({ where: { fileId: officialFileId } });
    const historicalWithoutThumbnail = await request<ApiSuccess<Current>>(first.baseUrl, '/api/v1/miniapp/disability-certification/current', { headers: headers(sessionA.token) });
    assert.equal(historicalWithoutThumbnail.status, 200, JSON.stringify(historicalWithoutThumbnail.body));
    const historicalMaterial = historicalWithoutThumbnail.body.data.materials.find((item) => item.fileId === officialFileId)!;
    assert.equal(historicalMaterial.thumbnail128Url, `/api/v1/miniapp/disability-certification/materials/${officialFileId}/thumbnail/128`);
    assert.equal(historicalMaterial.thumbnail256Url, undefined);

    const ownThumbnail = await fetch(`${first.baseUrl}${historicalMaterial.thumbnail128Url}`, { headers: headers(sessionA.token) });
    assert.equal(ownThumbnail.status, 200);
    assert.equal(ownThumbnail.headers.get('content-type'), 'image/png');
    assert.ok((await ownThumbnail.arrayBuffer()).byteLength > 0);
    assert.equal(await first.prisma.materialThumbnail.count({ where: { fileId: officialFileId, width: 128 } }), 1);
    const withGeneratedThumbnail = await request<ApiSuccess<Current>>(first.baseUrl, '/api/v1/miniapp/disability-certification/current', { headers: headers(sessionA.token) });
    const generatedMaterial = withGeneratedThumbnail.body.data.materials.find((item) => item.fileId === officialFileId)!;
    assert.equal(generatedMaterial.thumbnail128Url, `/api/v1/miniapp/disability-certification/materials/${officialFileId}/thumbnail/128`);
    assert.equal(generatedMaterial.thumbnail256Url, undefined);

    const crossThumbnail = await request<ApiError>(first.baseUrl, `/api/v1/miniapp/disability-certification/materials/${officialFileId}/thumbnail/128`, { headers: headers(sessionB.token) });
    assert.equal(crossThumbnail.status, 403, JSON.stringify(crossThumbnail.body));
    assert.equal(crossThumbnail.body.error.code, 'MATERIAL_ACCESS_FORBIDDEN');
    const pdfMaterial = withGeneratedThumbnail.body.data.materials.find((item) => item.fileId === officialPdfFileId)!;
    assert.equal(pdfMaterial.thumbnail128Url, undefined);
    const pdfThumbnail = await request<ApiError>(first.baseUrl, `/api/v1/miniapp/disability-certification/materials/${officialPdfFileId}/thumbnail/128`, { headers: headers(sessionA.token) });
    assert.equal(pdfThumbnail.status, 404, JSON.stringify(pdfThumbnail.body));
    assert.equal(pdfThumbnail.body.error.code, 'MATERIAL_THUMBNAIL_NOT_FOUND');

    const avatarPreparation = await request<ApiSuccess<Preparation>>(first.baseUrl, '/api/v1/miniapp/profile/avatar/prepare', {
      method: 'POST', headers: headers(sessionA.token), body: JSON.stringify({ fileName: 'avatar.png', mimeType: 'image/png', fileSize: pngBytes.length }),
    });
    assert.equal(avatarPreparation.status, 201, JSON.stringify(avatarPreparation.body));
    const avatarUpload = await fetch(`${first.baseUrl}${avatarPreparation.body.data.uploadUrl}`, {
      method: 'POST', headers: { 'content-type': 'application/octet-stream', 'x-upload-token': avatarPreparation.body.data.headers['x-upload-token'] }, body: pngBytes,
    });
    assert.equal(avatarUpload.status, 201);
    const avatar = await request<ApiSuccess<{ fileId: string }>>(first.baseUrl, '/api/v1/miniapp/profile/avatar', {
      method: 'POST', headers: headers(sessionA.token), body: JSON.stringify({ fileName: 'avatar.png', mimeType: 'image/png', fileSize: pngBytes.length, fileId: avatarPreparation.body.data.fileId, uploadToken: avatarPreparation.body.data.uploadToken }),
    });
    assert.equal(avatar.status, 201, JSON.stringify(avatar.body));
    const nonCertificationThumbnail = await request<ApiError>(first.baseUrl, `/api/v1/miniapp/disability-certification/materials/${avatar.body.data.fileId}/thumbnail/128`, { headers: headers(sessionA.token) });
    assert.equal(nonCertificationThumbnail.status, 403, JSON.stringify(nonCertificationThumbnail.body));
    assert.equal(nonCertificationThumbnail.body.error.code, 'MATERIAL_ACCESS_FORBIDDEN');

    await first.prisma.disabilityCertificationApplication.update({
      where: { auditTaskId: submitted.body.data.certification.auditTaskId! },
      data: { status: 'rejected', rejectReason: '请更换正面材料' },
    });
    const rejected = await request<ApiSuccess<Current>>(first.baseUrl, '/api/v1/miniapp/disability-certification/current', { headers: headers(sessionA.token) });
    assert.equal(rejected.status, 200, JSON.stringify(rejected.body));
    assert.equal(rejected.body.data.status, 'rejected');
    const rejectedFrontId = rejected.body.data.materials.find((item) => item.materialType === 'certificate_front')!.fileId;
    const replacedRejectedFront = await uploadAndCommit(first.baseUrl, sessionA.token, 'certificate_front', 'front-rejected.png', 'image/png', rejectedFrontId);
    assert.equal(replacedRejectedFront.status, 201, JSON.stringify(replacedRejectedFront.body));
    assert.equal(replacedRejectedFront.body.data.status, 'rejected');
    assert.equal(replacedRejectedFront.body.data.materials.some((item) => item.fileId === rejectedFrontId), false);
    const rejectedSupplementaryId = replacedRejectedFront.body.data.materials.find((item) => item.materialType === 'supplementary')!.fileId;
    const replacedRejectedSupplementary = await uploadAndCommit(first.baseUrl, sessionA.token, 'supplementary', 'extra-rejected.png', 'image/png', rejectedSupplementaryId);
    assert.equal(replacedRejectedSupplementary.status, 201, JSON.stringify(replacedRejectedSupplementary.body));
    assert.equal(replacedRejectedSupplementary.body.data.materials.filter((item) => item.materialType === 'supplementary').length, 4);
    assert.equal(replacedRejectedSupplementary.body.data.materials.some((item) => item.fileId === rejectedSupplementaryId), false);
    const deletedRejectedSupplementaryId = replacedRejectedSupplementary.body.data.materials.find((item) => item.materialType === 'supplementary')!.fileId;
    const deletedRejectedSupplementary = await request<ApiSuccess<Current>>(first.baseUrl, `/api/v1/miniapp/disability-certification/materials/${deletedRejectedSupplementaryId}`, { method: 'DELETE', headers: headers(sessionA.token) });
    assert.equal(deletedRejectedSupplementary.status, 200, JSON.stringify(deletedRejectedSupplementary.body));
    assert.equal(deletedRejectedSupplementary.body.data.materials.some((item) => item.fileId === deletedRejectedSupplementaryId), false);
    const resubmitted = await request<ApiSuccess<{ certification: Current }>>(first.baseUrl, '/api/v1/miniapp/disability-certification/submissions', { method: 'POST', headers: headers(sessionA.token), body: JSON.stringify({ disabilityType: '肢体残疾', disabilityLevel: '三级', certificateNumber: '330106199001011234' }) });
    assert.equal(resubmitted.status, 201, JSON.stringify(resubmitted.body));
    assert.equal(resubmitted.body.data.certification.status, 'platform_pending');
    assert.equal(resubmitted.body.data.certification.materials.some((item) => item.fileId === rejectedFrontId), false);
    assert.equal(resubmitted.body.data.certification.materials.some((item) => item.fileId === deletedRejectedSupplementaryId), false);

    await first.app.close();
    second = await boot();
    const afterRestart = await request<ApiSuccess<Current>>(second.baseUrl, '/api/v1/miniapp/disability-certification/current', { headers: headers(sessionA.token) });
    assert.equal(afterRestart.status, 200, JSON.stringify(afterRestart.body));
    assert.equal(afterRestart.body.data.materials.filter((item) => item.materialType === 'certificate_front').length, 1);
    assert.equal(afterRestart.body.data.materials.filter((item) => item.materialType === 'certificate_back').length, 1);
    assert.equal(afterRestart.body.data.materials.filter((item) => item.materialType === 'supplementary').length, 3);
  } finally {
    const prisma = second?.prisma ?? first.prisma;
    await prisma.disabilityCertificationMaterialDraftSession.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.disabilityCertificationMaterialDraft.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.disabilityCertificationMaterial.deleteMany({ where: { application: { userId: { in: [userA, userB] } } } });
    await prisma.disabilityCertificationStatusHistory.deleteMany({ where: { application: { userId: { in: [userA, userB] } } } });
    await prisma.disabilityCertificationOperationLog.deleteMany({ where: { application: { userId: { in: [userA, userB] } } } });
    await prisma.disabilityCertificationApplication.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.file.deleteMany({ where: { ownerId: { in: [userA, userB] }, purpose: 'disability_certificate' } });
    await prisma.candidateProfile.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.authSession.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.authAccount.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await second?.app.close();
    await first.app.close().catch(() => undefined);
  }
}

void main().then(() => console.log('miniapp disability material slots postgres http contract passed')).catch((error) => { console.error(error); process.exitCode = 1; });

function bytesForMimeType(mimeType: string): Buffer {
  if (mimeType === 'image/jpeg') return jpegBytes;
  if (mimeType === 'image/png') return pngBytes;
  if (mimeType === 'application/pdf') return pdfBytes;
  throw new Error(`Unsupported test MIME type: ${mimeType}`);
}
