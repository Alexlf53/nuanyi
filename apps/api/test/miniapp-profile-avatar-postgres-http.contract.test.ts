import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import sharp from 'sharp';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { materialUploadErrorCodes } from '@nuanyi/shared-kernel';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiError {
  success: false;
  error: { code: string; message: string };
}

interface Avatar {
  fileId: string;
  fileName: string;
  mimeType: string;
  fileSize: number;
  readUrl: string;
  thumbnail128Url: string;
  thumbnail256Url: string;
}

interface UploadPreparation {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string;
  fileSize: number;
  uploadToken: string;
  uploadUrl: string;
  headers: Record<string, string>;
  allowedMimeTypes: string[];
  maxFileSizeBytes: number;
}

const pngBytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
const webpBytes = Buffer.from([82, 73, 70, 70, 4, 0, 0, 0, 87, 69, 66, 80]);
const pdfBytes = Buffer.from('%PDF-1.7');

async function boot() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function headers(token: string) {
  return { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
}

async function createSession(prisma: PrismaService, baseUrl: string, userId: string, phone: string) {
  const password = createPasswordHash('AvatarPass2026');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'miniapp',
      accountKey: `miniapp-profile-avatar-${userId}`,
      phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      userId,
    },
  });
  const login = await requestJson<{ token: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone, password: 'AvatarPass2026' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

async function main() {
  const jpegBytes = await sharp(pngBytes).jpeg().toBuffer();
  const suffix = randomUUID();
  const userA = `miniapp-avatar-a-${suffix}`;
  const userB = `miniapp-avatar-b-${suffix}`;
  const phoneBase = String(Date.now()).slice(-9);
  let first = await boot();
  let second: Awaited<ReturnType<typeof boot>> | undefined;
  try {
    const sessionA = await createSession(first.prisma, first.baseUrl, userA, `13${phoneBase}`);
    const sessionB = await createSession(first.prisma, first.baseUrl, userB, `15${phoneBase}`);

    for (const body of [
      { fileName: 'avatar.gif', mimeType: 'image/gif', fileSize: 12 },
      { fileName: 'avatar.webp', mimeType: 'image/webp', fileSize: webpBytes.length },
      { fileName: 'avatar.png', mimeType: 'image/png', fileSize: 10 * 1024 * 1024 + 1 },
    ]) {
      const invalid = await requestJson<ApiError>(first.baseUrl, '/api/v1/miniapp/profile/avatar/prepare', {
        method: 'POST', headers: headers(sessionA.token), body: JSON.stringify(body),
      });
      assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
    }

    const prepared = await requestJson<ApiSuccess<UploadPreparation>>(first.baseUrl, '/api/v1/miniapp/profile/avatar/prepare', {
      method: 'POST',
      headers: headers(sessionA.token),
      body: JSON.stringify({ fileName: 'avatar.png', mimeType: 'image/png', fileSize: pngBytes.length }),
    });
    assert.equal(prepared.status, 201, JSON.stringify(prepared.body));
    assert.deepEqual(prepared.body.data.allowedMimeTypes, ['image/jpeg', 'image/png']);
    assert.equal(prepared.body.data.maxFileSizeBytes, 10 * 1024 * 1024);

    const uploaded = await fetch(`${first.baseUrl}${prepared.body.data.uploadUrl}`, {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream', 'x-upload-token': prepared.body.data.headers['x-upload-token'] },
      body: pngBytes,
    });
    assert.equal(uploaded.status, 201);

    await assertBinaryUploadAccepted(first.baseUrl, sessionA.token, 'avatar.jpg', 'image/jpeg', jpegBytes);
    await assertBinaryUploadRejected(first.baseUrl, sessionA.token, 'avatar-webp-content.png', 'image/png', webpBytes, materialUploadErrorCodes.FileTypeMismatch, '上传文件类型与声明不一致');
    await assertBinaryUploadRejected(first.baseUrl, sessionA.token, 'avatar-mismatch.png', 'image/png', pdfBytes, materialUploadErrorCodes.FileTypeMismatch, '上传文件类型与声明不一致');
    await assertBinaryUploadRejected(first.baseUrl, sessionA.token, 'avatar-invalid.png', 'image/png', Buffer.from('not-an-image'), materialUploadErrorCodes.FileTypeInvalid, '上传文件类型无效');
    await assertBinaryUploadRejected(
      first.baseUrl,
      sessionA.token,
      'avatar-oversized.png',
      'image/png',
      Buffer.concat([pngBytes, Buffer.alloc(10 * 1024 * 1024 + 1 - pngBytes.length)]),
      materialUploadErrorCodes.FileSizeExceeded,
      '上传文件大小超过限制',
      10 * 1024 * 1024,
    );

    const commitBody = {
      fileId: prepared.body.data.fileId,
      fileName: prepared.body.data.fileName,
      mimeType: prepared.body.data.mimeType,
      fileSize: prepared.body.data.fileSize,
      uploadToken: prepared.body.data.uploadToken,
    };
    const crossUserCommit = await requestJson<ApiError>(first.baseUrl, '/api/v1/miniapp/profile/avatar', {
      method: 'POST', headers: headers(sessionB.token), body: JSON.stringify(commitBody),
    });
    assert.equal([400, 403].includes(crossUserCommit.status), true, JSON.stringify(crossUserCommit.body));

    const committed = await requestJson<ApiSuccess<Avatar>>(first.baseUrl, '/api/v1/miniapp/profile/avatar', {
      method: 'POST', headers: headers(sessionA.token), body: JSON.stringify(commitBody),
    });
    assert.equal(committed.status, 201, JSON.stringify(committed.body));
    assert.deepEqual(committed.body.data, {
      fileId: prepared.body.data.fileId,
      fileName: 'avatar.png',
      mimeType: 'image/png',
      fileSize: pngBytes.length,
      readUrl: '/api/v1/miniapp/profile/avatar/file',
      thumbnail128Url: '/api/v1/miniapp/profile/avatar/thumbnail/128',
      thumbnail256Url: '/api/v1/miniapp/profile/avatar/thumbnail/256',
    });

    const removed = await requestJson<ApiError>(first.baseUrl, '/api/v1/miniapp/profile/avatar', {
      headers: headers(sessionA.token),
    });
    assert.equal(removed.status, 404);

    const resume = await requestJson<ApiSuccess<{ avatar: Avatar | null }>>(first.baseUrl, '/api/v1/miniapp/resume/current', {
      headers: headers(sessionA.token),
    });
    assert.equal(resume.status, 200, JSON.stringify(resume.body));
    assert.deepEqual(resume.body.data.avatar, committed.body.data);

    const file = await fetch(`${first.baseUrl}${committed.body.data.readUrl}`, { headers: headers(sessionA.token) });
    assert.equal(file.status, 200);
    assert.equal(file.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await file.arrayBuffer()), pngBytes);
    for (const [width, expectedContentType] of [[128, 'image/png'], [256, 'image/png']] as const) {
      const thumbnail = await fetch(`${first.baseUrl}${committed.body.data[width === 128 ? 'thumbnail128Url' : 'thumbnail256Url']}`, { headers: headers(sessionA.token) });
      assert.equal(thumbnail.status, 200);
      assert.equal(thumbnail.headers.get('content-type'), expectedContentType);
      assert.ok(Buffer.from(await thumbnail.arrayBuffer()).length > 0);
      assert.equal(await first.prisma.materialThumbnail.count({ where: { fileId: committed.body.data.fileId, width } }), 1);
    }

    const replacement = await prepareUpload(first.baseUrl, sessionA.token, 'avatar-replacement.png', pngBytes);
    const replaced = await requestJson<ApiSuccess<Avatar>>(first.baseUrl, '/api/v1/miniapp/profile/avatar', {
      method: 'POST', headers: headers(sessionA.token), body: JSON.stringify(replacement.commitBody),
    });
    assert.equal(replaced.status, 201, JSON.stringify(replaced.body));
    assert.equal(replaced.body.data.fileId, replacement.commitBody.fileId);
    assert.notEqual(replaced.body.data.fileId, committed.body.data.fileId);
    assert.equal(await first.prisma.materialThumbnail.count({ where: { fileId: committed.body.data.fileId } }), 0);
    const resumeAfterReplacement = await requestJson<ApiSuccess<{ avatar: Avatar | null }>>(first.baseUrl, '/api/v1/miniapp/resume/current', {
      headers: headers(sessionA.token),
    });
    assert.equal(resumeAfterReplacement.status, 200, JSON.stringify(resumeAfterReplacement.body));
    assert.deepEqual(resumeAfterReplacement.body.data.avatar, replaced.body.data);
    const replacementFile = await fetch(`${first.baseUrl}${replaced.body.data.readUrl}`, { headers: headers(sessionA.token) });
    assert.equal(replacementFile.status, 200);
    assert.deepEqual(Buffer.from(await replacementFile.arrayBuffer()), pngBytes);

    const legacyAvatarFileId = `miniapp-profile-avatar-legacy-${userB}`;
    await first.prisma.file.create({
      data: {
        id: legacyAvatarFileId,
        fileName: 'legacy-avatar.png',
        mimeType: 'image/png',
        fileSize: 4,
        publicUrl: '/materials/dev/legacy/legacy-avatar.png',
        ownerType: 'user',
        ownerId: userB,
        purpose: 'profile_avatar',
      },
    });
    await first.prisma.materialContent.create({
      data: { fileId: legacyAvatarFileId, bytes: pngBytes, mimeType: 'image/png' },
    });
    const otherResume = await requestJson<ApiSuccess<{ avatar: Avatar | null }>>(first.baseUrl, '/api/v1/miniapp/resume/current', {
      headers: headers(sessionB.token),
    });
    assert.equal(otherResume.status, 200);
    assert.equal(otherResume.body.data.avatar?.fileId, legacyAvatarFileId);
    assert.equal(otherResume.body.data.avatar?.readUrl, '/api/v1/miniapp/profile/avatar/file');
    assert.equal('thumbnail128Url' in (otherResume.body.data.avatar ?? {}), false);
    assert.equal('thumbnail256Url' in (otherResume.body.data.avatar ?? {}), false);
    const otherRead = await fetch(`${first.baseUrl}/api/v1/miniapp/profile/avatar/file`, {
      headers: headers(sessionB.token),
    });
    assert.equal(otherRead.status, 200);
    assert.deepEqual(Buffer.from(await otherRead.arrayBuffer()), pngBytes);

    const anonymousRead = await requestJson<ApiError>(first.baseUrl, '/api/v1/miniapp/profile/avatar/file');
    assert.equal(anonymousRead.status, 401);
    assert.equal(await first.prisma.file.count({ where: { id: replacement.commitBody.fileId, ownerId: userA, purpose: 'profile_avatar' } }), 1);
    assert.equal(await first.prisma.materialContent.count({ where: { fileId: replacement.commitBody.fileId } }), 1);
    assert.equal(await first.prisma.materialThumbnail.count({ where: { fileId: replacement.commitBody.fileId } }), 2);

    await first.app.close();
    second = await boot();
    const resumeAfterRestart = await requestJson<ApiSuccess<{ avatar: Avatar | null }>>(second.baseUrl, '/api/v1/miniapp/resume/current', {
      headers: headers(sessionA.token),
    });
    assert.equal(resumeAfterRestart.status, 200, JSON.stringify(resumeAfterRestart.body));
    assert.deepEqual(resumeAfterRestart.body.data.avatar, replaced.body.data);
  } finally {
    const prisma = second?.prisma ?? first.prisma;
    const uploadFileIds = (await prisma.devMaterialUploadSession.findMany({
      where: { userId: { in: [userA, userB] } },
      select: { fileId: true },
    })).map((session) => session.fileId);
    await prisma.file.deleteMany({ where: { ownerId: { in: [userA, userB] }, purpose: 'profile_avatar' } });
    await prisma.materialContent.deleteMany({ where: { fileId: { in: uploadFileIds } } });
    await prisma.devMaterialUploadSession.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.candidateProfile.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.authSession.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.authAccount.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await second?.app.close();
    await first.app.close().catch(() => undefined);
  }
}

async function prepareUpload(baseUrl: string, token: string, fileName: string, bytes: Buffer) {
  const prepared = await requestJson<ApiSuccess<UploadPreparation>>(baseUrl, '/api/v1/miniapp/profile/avatar/prepare', {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify({ fileName, mimeType: 'image/png', fileSize: bytes.length }),
  });
  assert.equal(prepared.status, 201, JSON.stringify(prepared.body));
  const uploaded = await fetch(`${baseUrl}${prepared.body.data.uploadUrl}`, {
    method: 'POST',
    headers: { 'content-type': 'application/octet-stream', 'x-upload-token': prepared.body.data.headers['x-upload-token'] },
    body: bytes,
  });
  assert.equal(uploaded.status, 201);
  return {
    commitBody: {
      fileId: prepared.body.data.fileId,
      fileName: prepared.body.data.fileName,
      mimeType: prepared.body.data.mimeType,
      fileSize: prepared.body.data.fileSize,
      uploadToken: prepared.body.data.uploadToken,
    },
  };
}

async function assertBinaryUploadAccepted(baseUrl: string, token: string, fileName: string, mimeType: string, bytes: Buffer) {
  const prepared = await prepareBinaryUpload(baseUrl, token, fileName, mimeType, bytes.length);
  const uploaded = await fetch(`${baseUrl}${prepared.uploadUrl}`, {
    method: 'POST',
    headers: { 'content-type': 'application/octet-stream', 'x-upload-token': prepared.headers['x-upload-token'] },
    body: bytes,
  });
  assert.equal(uploaded.status, 201);
}

async function assertBinaryUploadRejected(
  baseUrl: string,
  token: string,
  fileName: string,
  mimeType: string,
  bytes: Buffer,
  expectedCode: string,
  expectedMessage: string,
  declaredFileSize = bytes.length,
) {
  const prepared = await prepareBinaryUpload(baseUrl, token, fileName, mimeType, declaredFileSize);
  const uploaded = await requestJson<ApiError>(baseUrl, prepared.uploadUrl, {
    method: 'POST',
    headers: { 'content-type': 'application/octet-stream', 'x-upload-token': prepared.headers['x-upload-token'] },
    body: bytes,
  });
  assert.equal(uploaded.status, 400, JSON.stringify(uploaded.body));
  assert.equal(uploaded.body.error.code, expectedCode);
  assert.equal(uploaded.body.error.message, expectedMessage);
}

async function prepareBinaryUpload(baseUrl: string, token: string, fileName: string, mimeType: string, fileSize: number) {
  const prepared = await requestJson<ApiSuccess<UploadPreparation>>(baseUrl, '/api/v1/miniapp/profile/avatar/prepare', {
    method: 'POST',
    headers: headers(token),
    body: JSON.stringify({ fileName, mimeType, fileSize }),
  });
  assert.equal(prepared.status, 201, JSON.stringify(prepared.body));
  return prepared.body.data;
}

void main().then(() => {
  console.log('miniapp profile avatar postgres http contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
