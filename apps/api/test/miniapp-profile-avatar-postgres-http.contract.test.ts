import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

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
  const suffix = randomUUID();
  const userA = `miniapp-avatar-a-${suffix}`;
  const userB = `miniapp-avatar-b-${suffix}`;
  const phoneBase = String(Date.now()).slice(-9);
  let first = await boot();
  let second: Awaited<ReturnType<typeof boot>> | undefined;
  const avatarFileId = `miniapp-profile-avatar-${userA}`;

  try {
    const sessionA = await createSession(first.prisma, first.baseUrl, userA, `13${phoneBase}`);
    const sessionB = await createSession(first.prisma, first.baseUrl, userB, `15${phoneBase}`);

    const anonymous = await requestJson<ApiError>(first.baseUrl, '/api/v1/miniapp/profile/avatar');
    assert.equal(anonymous.status, 401);

    for (const body of [
      { fileName: 'avatar.gif', mimeType: 'image/gif', fileSize: 12 },
      { fileName: 'avatar.png', mimeType: 'image/png', fileSize: 5 * 1024 * 1024 + 1 },
    ]) {
      const invalid = await requestJson<ApiError>(first.baseUrl, '/api/v1/miniapp/profile/avatar/prepare', {
        method: 'POST', headers: headers(sessionA.token), body: JSON.stringify(body),
      });
      assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
    }

    const prepared = await requestJson<ApiSuccess<UploadPreparation>>(first.baseUrl, '/api/v1/miniapp/profile/avatar/prepare', {
      method: 'POST',
      headers: headers(sessionA.token),
      body: JSON.stringify({ fileName: 'avatar.png', mimeType: 'image/png', fileSize: 4 }),
    });
    assert.equal(prepared.status, 201, JSON.stringify(prepared.body));
    assert.deepEqual(prepared.body.data.allowedMimeTypes, ['image/jpeg', 'image/png', 'image/webp']);
    assert.equal(prepared.body.data.maxFileSizeBytes, 5 * 1024 * 1024);

    const uploaded = await fetch(`${first.baseUrl}${prepared.body.data.uploadUrl}`, {
      method: 'POST',
      headers: { 'content-type': 'application/octet-stream', 'x-upload-token': prepared.body.data.headers['x-upload-token'] },
      body: Buffer.from([1, 2, 3, 4]),
    });
    assert.equal(uploaded.status, 201);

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
      fileId: avatarFileId,
      fileName: 'avatar.png',
      mimeType: 'image/png',
      fileSize: 4,
      readUrl: '/api/v1/miniapp/profile/avatar/file',
    });

    const profile = await requestJson<ApiSuccess<Avatar | null>>(first.baseUrl, '/api/v1/miniapp/profile/avatar', {
      headers: headers(sessionA.token),
    });
    assert.equal(profile.status, 200);
    assert.deepEqual(profile.body.data, committed.body.data);

    const resume = await requestJson<ApiSuccess<{ avatar: Avatar | null }>>(first.baseUrl, '/api/v1/miniapp/resume/current', {
      headers: headers(sessionA.token),
    });
    assert.equal(resume.status, 200, JSON.stringify(resume.body));
    assert.deepEqual(resume.body.data.avatar, committed.body.data);

    const file = await fetch(`${first.baseUrl}${committed.body.data.readUrl}`, { headers: headers(sessionA.token) });
    assert.equal(file.status, 200);
    assert.equal(file.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await file.arrayBuffer()), Buffer.from([1, 2, 3, 4]));

    const otherProfile = await requestJson<ApiSuccess<Avatar | null>>(first.baseUrl, '/api/v1/miniapp/profile/avatar', {
      headers: headers(sessionB.token),
    });
    assert.equal(otherProfile.status, 200);
    assert.equal(otherProfile.body.data, null);
    const otherRead = await requestJson<ApiError>(first.baseUrl, '/api/v1/miniapp/profile/avatar/file', {
      headers: headers(sessionB.token),
    });
    assert.equal(otherRead.status, 404);

    assert.equal(await first.prisma.file.count({ where: { id: avatarFileId, ownerId: userA, purpose: 'profile_avatar' } }), 1);

    await first.app.close();
    second = await boot();
    const profileAfterRestart = await requestJson<ApiSuccess<Avatar | null>>(second.baseUrl, '/api/v1/miniapp/profile/avatar', {
      headers: headers(sessionA.token),
    });
    assert.equal(profileAfterRestart.status, 200, JSON.stringify(profileAfterRestart.body));
    assert.deepEqual(profileAfterRestart.body.data, committed.body.data);
    const resumeAfterRestart = await requestJson<ApiSuccess<{ avatar: Avatar | null }>>(second.baseUrl, '/api/v1/miniapp/resume/current', {
      headers: headers(sessionA.token),
    });
    assert.equal(resumeAfterRestart.status, 200, JSON.stringify(resumeAfterRestart.body));
    assert.deepEqual(resumeAfterRestart.body.data.avatar, committed.body.data);
  } finally {
    const prisma = second?.prisma ?? first.prisma;
    await prisma.file.deleteMany({ where: { ownerId: { in: [userA, userB] }, purpose: 'profile_avatar' } });
    await prisma.candidateProfile.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.authSession.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.authAccount.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await second?.app.close();
    await first.app.close().catch(() => undefined);
  }
}

void main().then(() => {
  console.log('miniapp profile avatar postgres http contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
