import 'reflect-metadata';

import assert from 'node:assert/strict';
import { execFileSync } from 'node:child_process';
import { randomUUID } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { NestFactory } from '@nestjs/core';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();
const ACCOUNT_KEY = 'local-enterprise-talent-runtime-admin';
const READONLY_ACCOUNT_KEY = 'local-enterprise-talent-runtime-readonly';
const COMPANY_ID = 'local-enterprise-talent-runtime-company';
const CANDIDATE_ID = 'local-enterprise-talent-runtime-candidate';
const JOB_ID = 'local-enterprise-talent-runtime-job';
const READONLY_PHONE = '13812345679';
const READONLY_ROLE_CODE = 'enterprise_talent_runtime_readonly';

async function main() {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  const seedSource = readFileSync('scripts/seed-enterprise-talent-runtime.ts', 'utf8');
  assert.match(seedSource, /prisma\.job\.upsert\(/);
  assert.doesNotMatch(seedSource, /Prisma\.sql|\$executeRaw/);
  assert.doesNotMatch(seedSource, /roleCode/);

  const command = ['--filter', '@nuanyi/api', 'seed:enterprise-talent-runtime'];
  assertSeedRejected(command, { DATABASE_URL, NUNYI_LOCAL_DEV_SEED: '', NODE_ENV: 'test' }, /NUNYI_LOCAL_DEV_SEED=1 is required/);
  assertSeedRejected(command, { DATABASE_URL, NUNYI_LOCAL_DEV_SEED: '1', NODE_ENV: 'production' }, /disabled in production/);
  assertSeedRejected(command, { DATABASE_URL: '', NUNYI_LOCAL_DEV_SEED: '1', NODE_ENV: 'test' }, /DATABASE_URL is required/);
  const invalidDatabaseUrl = 'not-a-database-url-with-runtime-seed-secret';
  const invalidDatabaseOutput = seedFailureOutput(command, {
    DATABASE_URL: invalidDatabaseUrl,
    NUNYI_LOCAL_DEV_SEED: '1',
    NODE_ENV: 'test',
  });
  assert.match(invalidDatabaseOutput, /enterprise talent runtime seed failed/);
  assert.doesNotMatch(invalidDatabaseOutput, /not-a-database-url|runtime-seed-secret/);

  const first = runSeed(command);
  const second = runSeed(command);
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
    const readonlyAccount = await prisma.authAccount.findUniqueOrThrow({ where: { accountKey: READONLY_ACCOUNT_KEY } });
    const readonlyRole = await prisma.rbacRole.findUniqueOrThrow({
      where: { surface_code: { surface: 'enterprise', code: READONLY_ROLE_CODE } },
    });
    assert.equal(await prisma.rbacAccountRole.count({ where: { accountId: readonlyAccount.id } }), 1);
    assert.equal(
      await prisma.rbacAccountRole.count({ where: { accountId: readonlyAccount.id, roleId: readonlyRole.id } }),
      1,
    );
    assert.equal(await prisma.rbacRolePermission.count({ where: { roleId: readonlyRole.id } }), 1);
    await prisma.enterpriseTalentShortlist.deleteMany({ where: { companyId: COMPANY_ID, candidateId: CANDIDATE_ID } });

    const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: '13812345678', password: '123456' }),
    });
    assert.equal(login.status, 201, JSON.stringify(login.body));
    const headers = { authorization: `Bearer ${login.body.token}` };
    const listed = await request<{
      data: { items: Array<{ candidateId: string; shortlisted: boolean }>; jobOptions: Array<{ jobId: string }> };
    }>(baseUrl, `/api/v1/enterprise/candidates/by-job?jobId=${JOB_ID}&page=1&pageSize=20`, { headers });
    assert.equal(listed.status, 200, JSON.stringify(listed.body));
    assert.equal(listed.body.data.jobOptions.some((job) => job.jobId === JOB_ID), true);
    assert.equal(listed.body.data.items.find((item) => item.candidateId === CANDIDATE_ID)?.shortlisted, false);

    const shortlisted = await request<{ data: { shortlist: { candidateId: string } } }>(
      baseUrl,
      `/api/v1/enterprise/candidates/by-job/${CANDIDATE_ID}/shortlist`,
      { method: 'POST', headers },
    );
    assert.equal(shortlisted.status, 201, JSON.stringify(shortlisted.body));
    assert.equal(shortlisted.body.data.shortlist.candidateId, CANDIDATE_ID);
    const readback = await request<{ data: { items: Array<{ candidateId: string; shortlisted: boolean }> } }>(
      baseUrl,
      `/api/v1/enterprise/candidates/by-job?jobId=${JOB_ID}&page=1&pageSize=20`,
      { headers },
    );
    assert.equal(readback.status, 200, JSON.stringify(readback.body));
    assert.equal(readback.body.data.items.find((item) => item.candidateId === CANDIDATE_ID)?.shortlisted, true);

    const readonlyLogin = await request<{
      token: string;
      roles: string[];
      permissions: EnterprisePermissionCode[];
    }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: READONLY_PHONE, password: '123456' }),
    });
    assert.equal(readonlyLogin.status, 201, JSON.stringify(readonlyLogin.body));
    assert.deepEqual(readonlyLogin.body.roles, [READONLY_ROLE_CODE]);
    assert.deepEqual(readonlyLogin.body.permissions, [EnterprisePermissionCode.DashboardView]);
    const readonlyHeaders = { authorization: `Bearer ${readonlyLogin.body.token}` };
    const readonlyList = await request<{ error: { code: string } }>(
      baseUrl,
      `/api/v1/enterprise/candidates/by-job?jobId=${JOB_ID}&page=1&pageSize=20`,
      { headers: readonlyHeaders },
    );
    assert.equal(readonlyList.status, 403, JSON.stringify(readonlyList.body));
    assert.equal(readonlyList.body.error.code, 'AUTH_PERMISSION_DENIED');
    const readonlyShortlist = await request<{ error: { code: string } }>(
      baseUrl,
      `/api/v1/enterprise/candidates/by-job/${CANDIDATE_ID}/shortlist`,
      { method: 'POST', headers: readonlyHeaders },
    );
    assert.equal(readonlyShortlist.status, 403, JSON.stringify(readonlyShortlist.body));
    assert.equal(readonlyShortlist.body.error.code, 'AUTH_PERMISSION_DENIED');

    const externalRoleBindingAccount = await prisma.authAccount.create({
      data: {
        surface: 'enterprise',
        accountKey: `enterprise-talent-runtime-role-guard-${randomUUID()}`,
        phone: '13800000000',
        passwordHash: 'fixture',
        passwordSalt: 'fixture',
        status: 'active',
        companyId: COMPANY_ID,
      },
    });
    await prisma.rbacAccountRole.create({
      data: { accountId: externalRoleBindingAccount.id, roleId: readonlyRole.id },
    });
    try {
      const beforeReadonlyAccount = await prisma.authAccount.findUniqueOrThrow({
        where: { id: readonlyAccount.id },
        select: {
          phone: true,
          passwordHash: true,
          passwordSalt: true,
          status: true,
          mustChangePassword: true,
          companyId: true,
          displayName: true,
        },
      });
      const beforeRole = await prisma.rbacRole.findUniqueOrThrow({
        where: { id: readonlyRole.id },
        select: { name: true, companyId: true, statusLabel: true },
      });
      const beforePermissions = await prisma.rbacRolePermission.findMany({
        where: { roleId: readonlyRole.id },
        select: { permissionCode: true },
        orderBy: { permissionCode: 'asc' },
      });
      const rejectedOutput = seedFailureOutput(command, {
        DATABASE_URL,
        NUNYI_LOCAL_DEV_SEED: '1',
        NODE_ENV: 'test',
      });
      assert.match(rejectedOutput, /readonly role is already bound to another account/);
      assert.deepEqual(
        await prisma.authAccount.findUniqueOrThrow({
          where: { id: readonlyAccount.id },
          select: {
            phone: true,
            passwordHash: true,
            passwordSalt: true,
            status: true,
            mustChangePassword: true,
            companyId: true,
            displayName: true,
          },
        }),
        beforeReadonlyAccount,
      );
      assert.deepEqual(
        await prisma.rbacRole.findUniqueOrThrow({
          where: { id: readonlyRole.id },
          select: { name: true, companyId: true, statusLabel: true },
        }),
        beforeRole,
      );
      assert.deepEqual(
        await prisma.rbacRolePermission.findMany({
          where: { roleId: readonlyRole.id },
          select: { permissionCode: true },
          orderBy: { permissionCode: 'asc' },
        }),
        beforePermissions,
      );
      assert.equal(
        await prisma.rbacAccountRole.count({ where: { roleId: readonlyRole.id } }),
        2,
      );
    } finally {
      await prisma.rbacAccountRole.deleteMany({ where: { accountId: externalRoleBindingAccount.id } });
      await prisma.authAccount.delete({ where: { id: externalRoleBindingAccount.id } });
    }
  } finally {
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

function runSeed(command: string[]): string {
  return execFileSync('pnpm', command, {
    cwd: process.cwd(),
    env: { ...process.env, DATABASE_URL, NUNYI_LOCAL_DEV_SEED: '1', NODE_ENV: 'test' },
    encoding: 'utf8',
  });
}

function assertSeedRejected(command: string[], overrides: NodeJS.ProcessEnv, expectedMessage: RegExp): void {
  assert.match(seedFailureOutput(command, overrides), expectedMessage);
}

function seedFailureOutput(command: string[], overrides: NodeJS.ProcessEnv): string {
  try {
    execFileSync('pnpm', command, {
      cwd: process.cwd(),
      env: { ...process.env, ...overrides },
      encoding: 'utf8',
      stdio: 'pipe',
    });
  } catch (error) {
    if (error && typeof error === 'object' && 'stderr' in error) {
      return String((error as { stderr?: unknown }).stderr);
    }
  }
  throw new Error('seed command unexpectedly succeeded');
}

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

void main()
  .then(() => console.log('enterprise talent runtime seed HTTP contract passed'))
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
