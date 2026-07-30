import 'reflect-metadata';

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { NestFactory } from '@nestjs/core';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();
const ACCOUNT_KEY = 'local-enterprise-talent-runtime-admin';
const READONLY_ACCOUNT_KEY = 'local-enterprise-talent-runtime-readonly';
const JOB_ID = 'local-enterprise-talent-runtime-job';
const CANDIDATE_ID = 'local-enterprise-talent-runtime-candidate';

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

function runSeed() {
  return execFileSync('pnpm', ['--filter', '@nuanyi/api', 'seed:enterprise-talent-runtime'], {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL, NUNYI_LOCAL_DEV_SEED: '1', NODE_ENV: 'test' },
    encoding: 'utf8',
  });
}

async function main() {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  const first = runSeed();
  const second = runSeed();
  assert.equal(first.trim().split('\n').at(-1), 'enterprise talent runtime seed completed');
  assert.equal(second.trim().split('\n').at(-1), 'enterprise talent runtime seed completed');
  assert.doesNotMatch(`${first}\n${second}`, /123456|DATABASE_URL|token/i);

  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');

  try {
    const baseUrl = await app.getUrl();
    const prisma = app.get(PrismaService);
    assert.equal(await prisma.authAccount.count({ where: { accountKey: ACCOUNT_KEY } }), 1);
    assert.equal(await prisma.authAccount.count({ where: { accountKey: READONLY_ACCOUNT_KEY } }), 1);
    assert.equal(await prisma.job.count({ where: { id: JOB_ID } }), 1);
    assert.equal(await prisma.candidateProfile.count({ where: { userId: CANDIDATE_ID } }), 1);

    const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '13812345678', password: '123456' }),
    });
    assert.equal(login.status, 201, JSON.stringify(login.body));
    const headers = { authorization: `Bearer ${login.body.token}` };
    const list = await request<{ data: { items: Array<{ candidateId: string }>; jobOptions: Array<{ jobId: string }> } }>(
      baseUrl,
      `/api/v1/enterprise/candidates/by-job?jobId=${JOB_ID}&page=1&pageSize=20`,
      { headers },
    );
    assert.equal(list.status, 200, JSON.stringify(list.body));
    assert.equal(list.body.data.jobOptions.some((job) => job.jobId === JOB_ID), true);
    assert.equal(list.body.data.items.some((item) => item.candidateId === CANDIDATE_ID), true);
    const detail = await request<{ data: { candidateId: string } }>(
      baseUrl,
      `/api/v1/enterprise/candidates/by-job/${CANDIDATE_ID}`,
      { headers },
    );
    assert.equal(detail.status, 200, JSON.stringify(detail.body));
    assert.equal(detail.body.data.candidateId, CANDIDATE_ID);

    assert.equal((await request<unknown>(baseUrl, `/api/v1/enterprise/candidates/by-job?jobId=${JOB_ID}`)).status, 401);
    const readonly = await request<{ token: string; permissions: EnterprisePermissionCode[] }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '13812345679', password: '123456' }),
    });
    assert.equal(readonly.status, 201, JSON.stringify(readonly.body));
    assert.deepEqual(readonly.body.permissions, [EnterprisePermissionCode.DashboardView]);
    assert.equal(
      (await request<unknown>(baseUrl, `/api/v1/enterprise/candidates/by-job?jobId=${JOB_ID}`, {
        headers: { authorization: `Bearer ${readonly.body.token}` },
      })).status,
      403,
    );
  } finally {
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('enterprise talent runtime seed HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
