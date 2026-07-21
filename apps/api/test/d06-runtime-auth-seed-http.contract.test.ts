import 'reflect-metadata';
import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const databaseUrl = process.env.DATABASE_URL;

async function request<T>(url: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${url}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function main() {
  assert.ok(databaseUrl, 'DATABASE_URL is required');
  const command = ['--filter', '@nuanyi/api', 'seed:d06-runtime-auth'];
  const first = execFileSync('pnpm', command, { cwd: process.cwd(), env: { ...process.env, DATABASE_URL: databaseUrl }, encoding: 'utf8' });
  const second = execFileSync('pnpm', command, { cwd: process.cwd(), env: { ...process.env, DATABASE_URL: databaseUrl }, encoding: 'utf8' });
  const firstSeed = JSON.parse(first.trim().split('\n').at(-1)!) as Record<string, string>;
  const secondSeed = JSON.parse(second.trim().split('\n').at(-1)!) as Record<string, string>;
  assert.deepEqual(secondSeed, firstSeed);

  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  try {
    const url = await app.getUrl();
    const prisma = app.get(PrismaService);
    const candidate = await request<{ token: string }>(url, '/api/v1/miniapp/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: firstSeed.NUNYI_D06_CANDIDATE_PHONE, password: firstSeed.NUNYI_D06_PASSWORD }) });
    const enterprise = await request<{ token: string }>(url, '/api/v1/enterprise/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: firstSeed.NUNYI_D06_ENTERPRISE_PHONE, password: firstSeed.NUNYI_D06_PASSWORD }) });
    const admin = await request<{ token: string }>(url, '/api/v1/admin/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential: firstSeed.NUNYI_D06_ADMIN_PHONE, password: firstSeed.NUNYI_D06_PASSWORD }) });
    assert.equal(candidate.status, 201); assert.equal(enterprise.status, 201); assert.equal(admin.status, 201);
    const enterpriseJob = await request<{ success: true; data: { jobId: string } }>(url, `/api/v1/enterprise/jobs/${firstSeed.NUNYI_D06_JOB_ID}`, { headers: { authorization: `Bearer ${enterprise.body.token}` } });
    assert.equal(enterpriseJob.status, 200); assert.equal(enterpriseJob.body.data.jobId, firstSeed.NUNYI_D06_JOB_ID);
    const publicJob = await request<{ success: true; data: { jobId: string } }>(url, `/api/v1/miniapp/jobs/${firstSeed.NUNYI_D06_JOB_ID}`, { headers: { authorization: `Bearer ${candidate.body.token}` } });
    assert.equal(publicJob.status, 200); assert.equal(publicJob.body.data.jobId, firstSeed.NUNYI_D06_JOB_ID);
    await prisma.applicationLead.deleteMany({ where: { userId: firstSeed.NUNYI_D06_CANDIDATE_USER_ID, jobId: firstSeed.NUNYI_D06_JOB_ID } });
    await prisma.applicationStatusHistory.deleteMany({ where: { application: { userId: firstSeed.NUNYI_D06_CANDIDATE_USER_ID, jobId: firstSeed.NUNYI_D06_JOB_ID } } });
    await prisma.application.deleteMany({ where: { userId: firstSeed.NUNYI_D06_CANDIDATE_USER_ID, jobId: firstSeed.NUNYI_D06_JOB_ID } });
    const precheck = await request<{ success: true; data: { blockReasons: string[]; jobId: string } }>(url, '/api/v1/miniapp/applications/precheck', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${candidate.body.token}` }, body: JSON.stringify({ jobId: firstSeed.NUNYI_D06_JOB_ID }) });
    assert.equal(precheck.status, 201); assert.equal(precheck.body.data.jobId, firstSeed.NUNYI_D06_JOB_ID); assert.equal(precheck.body.data.blockReasons.includes('job_not_found'), false);
    assert.equal(precheck.body.data.blockReasons.length, 0);
    const created = await request<{ success: true; data: { applicationId: string } }>(url, '/api/v1/miniapp/applications', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${candidate.body.token}` }, body: JSON.stringify({ jobId: firstSeed.NUNYI_D06_JOB_ID }) });
    assert.equal(created.status, 201);
    const list = await request<{ success: true; data: { items: Array<{ applicationId: string }> } }>(url, '/api/v1/miniapp/applications?page=1&pageSize=20', { headers: { authorization: `Bearer ${candidate.body.token}` } });
    assert.equal(list.status, 200); assert.equal(list.body.data.items.some((item) => item.applicationId === created.body.data.applicationId), true);
    const detail = await request<{ success: true; data: { applicationId: string } }>(url, `/api/v1/miniapp/applications/${created.body.data.applicationId}`, { headers: { authorization: `Bearer ${candidate.body.token}` } });
    assert.equal(detail.status, 200); assert.equal(detail.body.data.applicationId, created.body.data.applicationId);
    const duplicate = await request(url, '/api/v1/miniapp/applications', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${candidate.body.token}` }, body: JSON.stringify({ jobId: firstSeed.NUNYI_D06_JOB_ID }) });
    assert.notEqual(duplicate.status, 201);
    await prisma.job.update({ where: { id: firstSeed.NUNYI_D06_JOB_ID }, data: { status: 'draft' } });
    const unpublished = await request<{ success: true; data: { blockReasons: string[] } }>(url, '/api/v1/miniapp/applications/precheck', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${candidate.body.token}` }, body: JSON.stringify({ jobId: firstSeed.NUNYI_D06_JOB_ID }) });
    assert.equal(unpublished.status, 201); assert.equal(unpublished.body.data.blockReasons.includes('job_not_found'), true);
    await prisma.job.update({ where: { id: firstSeed.NUNYI_D06_JOB_ID }, data: { status: 'published' } });
    const missing = await request<{ success: true; data: { blockReasons: string[] } }>(url, '/api/v1/miniapp/applications/precheck', { method: 'POST', headers: { 'content-type': 'application/json', authorization: `Bearer ${candidate.body.token}` }, body: JSON.stringify({ jobId: 'd06-job-missing' }) });
    assert.equal(missing.status, 201); assert.equal(missing.body.data.blockReasons.includes('job_not_found'), true);
  } finally { await app.close(); }
}

void main().then(() => console.log('d06 runtime auth seed http contract passed')).catch((error) => { console.error(error); process.exitCode = 1; });
