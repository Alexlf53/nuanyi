import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type Preparation = {
  fileId: string;
  fileName: string;
  fileSize: number;
  mimeType: string;
  uploadToken: string;
  uploadUrl: string;
  headers: Record<string, string>;
};

type AttachmentRead = {
  attachmentId: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  downloadUrl: string;
  uploadToken?: string;
  uploadUrl?: string;
};

type ApiResponse<T> = { success: boolean; data?: T; error?: { code: string } };

const DATABASE_URL = process.env.DATABASE_URL?.trim();
const suffix = randomUUID();
const owner = `resume-attachment-owner-${suffix}`;
const other = `resume-attachment-other-${suffix}`;
const bytes = Buffer.from(`resume-attachment-bytes-${suffix}`);

async function boot() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, url: await app.getUrl(), prisma: app.get(PrismaService) };
}

function headers(userId: string, extra: Record<string, string> = {}): Record<string, string> {
  return { 'x-miniapp-session-user-id': userId, ...extra };
}

async function prepare(url: string, userId = owner): Promise<Preparation> {
  const response = await fetch(`${url}/api/v1/miniapp/resume/attachments/prepare`, {
    method: 'POST',
    headers: { ...headers(userId), 'content-type': 'application/json' },
    body: JSON.stringify({ fileName: 'resume.pdf', fileType: 'application/pdf', fileSize: bytes.length }),
  });
  assert.equal(response.status, 201);
  const body = await response.json() as ApiResponse<Preparation>;
  assert.equal(body.success, true);
  assert.equal(body.data?.headers['x-upload-token'], body.data?.uploadToken);
  assert.ok(body.data);
  assert.equal(typeof body.data.fileId, 'string');
  assert.equal(typeof body.data.uploadToken, 'string');
  assert.equal(typeof body.data.uploadUrl, 'string');
  return body.data;
}

function assertReadDoesNotExposeUploadCredentials(attachment: AttachmentRead): void {
  assert.equal('uploadToken' in attachment, false);
  assert.equal('uploadUrl' in attachment, false);
}

async function upload(url: string, preparation: Preparation): Promise<void> {
  const response = await fetch(`${url}${preparation.uploadUrl}`, {
    method: 'POST',
    headers: { 'content-type': 'application/octet-stream', ...preparation.headers },
    body: bytes,
  });
  assert.equal(response.status, 201);
}

async function submit(url: string, preparation: Preparation, userId = owner, patch: Record<string, unknown> = {}) {
  return fetch(`${url}/api/v1/miniapp/resume/attachments`, {
    method: 'POST',
    headers: { ...headers(userId), 'content-type': 'application/json' },
    body: JSON.stringify({
      uploadToken: preparation.uploadToken,
      fileId: preparation.fileId,
      fileName: preparation.fileName,
      fileType: preparation.mimeType,
      fileSize: preparation.fileSize,
      ...patch,
    }),
  });
}

async function countAttachments(prisma: PrismaService): Promise<{ attachments: number; files: number }> {
  const [attachments, files] = await Promise.all([
    prisma.resumeAttachment.count({ where: { userId: owner, applicationId: null } }),
    prisma.file.count({ where: { ownerId: owner, purpose: 'resume_attachment' } }),
  ]);
  return { attachments, files };
}

function failNextTransactions(prisma: PrismaService): () => void {
  const target = prisma as unknown as { $transaction: unknown };
  const original = target.$transaction;
  target.$transaction = async () => {
    throw new Error('injected attachment transaction failure');
  };
  return () => {
    target.$transaction = original;
  };
}

async function main() {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  const storageDirectory = mkdtempSync(join(tmpdir(), 'nuanyi-resume-attachment-token-'));
  const previousMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const previousDirectory = process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR = storageDirectory;

  const first = await boot();
  let second: Awaited<ReturnType<typeof boot>> | undefined;
  let attachmentId: string | undefined;
  try {
    const before = await countAttachments(first.prisma);
    const invalid = await submit(first.url, {
      fileId: `file-${suffix}`,
      fileName: 'resume.pdf',
      fileSize: bytes.length,
      mimeType: 'application/pdf',
      uploadToken: randomUUID(),
      uploadUrl: '',
      headers: {},
    });
    assert.equal(invalid.status, 403);
    assert.deepEqual(await countAttachments(first.prisma), before);

    const notUploaded = await prepare(first.url);
    assert.equal((await submit(first.url, notUploaded)).status, 403);
    assert.deepEqual(await countAttachments(first.prisma), before);

    const uploaded = await prepare(first.url);
    await upload(first.url, uploaded);
    assert.equal((await submit(first.url, uploaded, owner, { fileName: 'forged.pdf' })).status, 403);
    assert.equal((await submit(first.url, uploaded, owner, { fileId: `wrong-${uploaded.fileId}` })).status, 403);
    assert.equal((await submit(first.url, uploaded, owner, { fileType: 'application/msword' })).status, 403);
    assert.equal((await submit(first.url, uploaded, owner, { fileSize: bytes.length + 1 })).status, 403);
    assert.deepEqual(await countAttachments(first.prisma), before);
    assert.equal((await submit(first.url, uploaded, other)).status, 403);
    assert.deepEqual(await countAttachments(first.prisma), before);

    const restoreWriteTransaction = failNextTransactions(first.prisma);
    try {
      assert.equal((await submit(first.url, uploaded)).status, 500);
    } finally {
      restoreWriteTransaction();
    }
    assert.deepEqual(await countAttachments(first.prisma), before);

    const created = await submit(first.url, uploaded);
    assert.equal(created.status, 201, await created.clone().text());
    const createdBody = await created.json() as ApiResponse<AttachmentRead>;
    attachmentId = createdBody.data?.attachmentId;
    assert.ok(attachmentId);
    assert.equal(createdBody.data?.downloadUrl, `/api/v1/materials/${encodeURIComponent(attachmentId)}/miniapp`);
    assertReadDoesNotExposeUploadCredentials(createdBody.data!);
    assert.deepEqual(await countAttachments(first.prisma), { attachments: before.attachments + 1, files: before.files + 1 });

    const listed = await fetch(`${first.url}/api/v1/miniapp/resume/attachments`, { headers: headers(owner) });
    assert.equal(listed.status, 200);
    const listedBody = await listed.json() as ApiResponse<AttachmentRead[]>;
    assert.ok(listedBody.data?.[0]);
    assertReadDoesNotExposeUploadCredentials(listedBody.data[0]);

    assert.equal((await submit(first.url, uploaded)).status, 403);
    assert.deepEqual(await countAttachments(first.prisma), { attachments: before.attachments + 1, files: before.files + 1 });

    const ownerRead = await fetch(`${first.url}/api/v1/materials/${attachmentId}/miniapp`, { headers: headers(owner) });
    assert.equal(ownerRead.status, 200);
    assert.deepEqual(Buffer.from(await ownerRead.arrayBuffer()), bytes);
    assert.equal((await fetch(`${first.url}/api/v1/materials/${attachmentId}/miniapp`, { headers: headers(other) })).status, 403);

    await first.app.close();
    second = await boot();
    const afterRestart = await fetch(`${second.url}/api/v1/materials/${attachmentId}/miniapp`, { headers: headers(owner) });
    assert.equal(afterRestart.status, 200);
    assert.deepEqual(Buffer.from(await afterRestart.arrayBuffer()), bytes);

    const restoreDeleteTransaction = failNextTransactions(second.prisma);
    try {
      assert.equal((await fetch(`${second.url}/api/v1/miniapp/resume/attachments/${attachmentId}`, { method: 'DELETE', headers: headers(owner) })).status, 500);
    } finally {
      restoreDeleteTransaction();
    }
    const afterFailedDelete = await fetch(`${second.url}/api/v1/materials/${attachmentId}/miniapp`, { headers: headers(owner) });
    assert.equal(afterFailedDelete.status, 200);
    assert.deepEqual(Buffer.from(await afterFailedDelete.arrayBuffer()), bytes);
    assert.deepEqual(await countAttachments(second.prisma), { attachments: before.attachments + 1, files: before.files + 1 });

    const deleted = await fetch(`${second.url}/api/v1/miniapp/resume/attachments/${attachmentId}`, { method: 'DELETE', headers: headers(owner) });
    assert.equal(deleted.status, 200);
    assert.equal((await fetch(`${second.url}/api/v1/materials/${attachmentId}/miniapp`, { headers: headers(owner) })).status, 404);
    assert.deepEqual(await countAttachments(second.prisma), before);
  } finally {
    if (attachmentId) {
      await (second?.prisma ?? first.prisma).file.deleteMany({ where: { id: attachmentId } });
      await (second?.prisma ?? first.prisma).resumeAttachment.deleteMany({ where: { id: attachmentId } });
    }
    await second?.app.close();
    await first.app.close();
    process.env.NUNYI_API_SESSION_SOURCE_MODE = previousMode;
    process.env.NUNYI_API_DEV_MATERIAL_STORAGE_DIR = previousDirectory;
  }
}

void main().then(() => console.log('miniapp resume attachment upload-token http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
