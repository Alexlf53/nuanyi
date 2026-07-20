import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();
const suffix = randomUUID();
const owner = `attachment-owner-${suffix}`;
const other = `attachment-other-${suffix}`;

async function boot() { assert.ok(DATABASE_URL); process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header'; const app = await NestFactory.create(AppModule, { logger: false }); app.setGlobalPrefix('api/v1'); await app.listen(0, '127.0.0.1'); return { app, url: await app.getUrl(), prisma: app.get(PrismaService) }; }
async function request(url: string, path: string, method = 'GET', user = owner) { const response = await fetch(`${url}${path}`, { method, headers: { 'x-miniapp-session-user-id': user } }); return { status: response.status, body: await response.json() as { data?: unknown[]; error?: { code?: string } } }; }
async function main() {
  const first = await boot(); const id = `attachment-${suffix}`;
  try {
    await first.prisma.resumeAttachment.create({ data: { id, resumeId: `resume-${suffix}`, userId: owner, fileName: 'resume.pdf', fileType: 'application/pdf', fileSize: 10, fileUrl: `/materials/dev/${owner}/resume.pdf`, uploadedAt: new Date() } });
    const listed = await request(first.url, '/api/v1/miniapp/resume/attachments'); assert.equal(listed.status, 200); assert.equal(listed.body.data?.length, 1);
    const download = await request(first.url, `/api/v1/miniapp/resume/attachments/${id}/download`); assert.equal(download.status, 200);
    assert.equal((await request(first.url, `/api/v1/miniapp/resume/attachments/${id}/download`, 'GET', other)).status, 403);
    const crossUserDelete = await request(first.url, `/api/v1/miniapp/resume/attachments/${id}`, 'DELETE', other);
    assert.equal(crossUserDelete.status, 403);
    assert.equal(crossUserDelete.body.error?.code, 'MINIAPP_RESUME_ATTACHMENT_SCOPE_DENIED');
  } finally { await first.app.close(); }
  const restarted = await boot(); try { assert.equal((await request(restarted.url, '/api/v1/miniapp/resume/attachments')).body.data?.length, 1); assert.equal((await request(restarted.url, `/api/v1/miniapp/resume/attachments/${id}`, 'DELETE')).status, 200); assert.equal((await request(restarted.url, '/api/v1/miniapp/resume/attachments')).body.data?.length, 0); } finally { await restarted.prisma.resumeAttachment.deleteMany({ where: { id } }); await restarted.app.close(); delete process.env.NUNYI_API_SESSION_SOURCE_MODE; }
}
void main().then(() => console.log('miniapp resume attachment prisma contract passed'));
