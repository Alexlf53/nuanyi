import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { PlatformRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface AccountDto {
  accountId: string;
  name: string;
  phone: string;
}

interface AccountPage {
  items: AccountDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
}

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiError {
  success: false;
  error: { code: string; message: string };
}

const databaseUrl = process.env.DATABASE_URL?.trim();
const suffix = randomUUID().replace(/-/g, '').slice(0, 8);
const phoneSuffix = randomUUID().replace(/\D/g, '').padEnd(8, '0').slice(0, 8);
const phones = [`139${phoneSuffix}`, `138${phoneSuffix}`, `137${phoneSuffix}`];

function headers(roleCode: PlatformRoleCode): Record<string, string> {
  return {
    'content-type': 'application/json',
    'x-admin-session-account-id': `admin-account-pagination-${suffix}`,
    'x-admin-session-role-code': roleCode,
  };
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

async function createAccount(baseUrl: string, name: string, phone: string): Promise<AccountDto> {
  const response = await requestJson<ApiSuccess<AccountDto>>(baseUrl, '/api/v1/admin/settings/accounts', {
    method: 'POST',
    headers: headers(PlatformRoleCode.PlatformAdmin),
    body: JSON.stringify({ name, phone, roleId: PlatformRoleCode.ServiceStaff }),
  });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body.data;
}

async function main() {
  assert.ok(databaseUrl, 'DATABASE_URL is required');
  const previousSessionMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'header';
  const { app, baseUrl, prisma } = await createApp();
  const createdAccountIds: string[] = [];

  try {
    const before = await requestJson<ApiSuccess<AccountPage>>(baseUrl, '/api/v1/admin/settings/accounts?page=1&pageSize=2', {
      headers: headers(PlatformRoleCode.PlatformAdmin),
    });
    assert.equal(before.status, 200, JSON.stringify(before.body));

    for (const [index, phone] of phones.entries()) {
      createdAccountIds.push((await createAccount(baseUrl, `分页账号-${index + 1}`, phone)).accountId);
    }

    const first = await requestJson<ApiSuccess<AccountPage>>(baseUrl, '/api/v1/admin/settings/accounts?page=1&pageSize=2', {
      headers: headers(PlatformRoleCode.PlatformAdmin),
    });
    assert.equal(first.status, 200, JSON.stringify(first.body));
    assert.deepEqual(first.body.data.pagination, {
      page: 1,
      pageSize: 2,
      totalItems: before.body.data.pagination.totalItems + 3,
      totalPages: Math.ceil((before.body.data.pagination.totalItems + 3) / 2),
    });
    assert.equal(first.body.data.items.length, 2);

    const firstRepeat = await requestJson<ApiSuccess<AccountPage>>(baseUrl, '/api/v1/admin/settings/accounts?page=1&pageSize=2', {
      headers: headers(PlatformRoleCode.PlatformAdmin),
    });
    assert.deepEqual(firstRepeat.body.data.items.map((item) => item.accountId), first.body.data.items.map((item) => item.accountId));

    const second = await requestJson<ApiSuccess<AccountPage>>(baseUrl, '/api/v1/admin/settings/accounts?page=2&pageSize=2', {
      headers: headers(PlatformRoleCode.PlatformAdmin),
    });
    assert.equal(second.status, 200, JSON.stringify(second.body));
    assert.equal(second.body.data.items.some((item) => first.body.data.items.some((firstItem) => firstItem.accountId === item.accountId)), false);

    const empty = await requestJson<ApiSuccess<AccountPage>>(
      baseUrl,
      `/api/v1/admin/settings/accounts?page=${first.body.data.pagination.totalPages + 1}&pageSize=2`,
      { headers: headers(PlatformRoleCode.PlatformAdmin) },
    );
    assert.equal(empty.status, 200, JSON.stringify(empty.body));
    assert.deepEqual(empty.body.data.items, []);
    assert.equal(empty.body.data.pagination.totalItems, first.body.data.pagination.totalItems);

    const forbidden = await requestJson<ApiError>(baseUrl, '/api/v1/admin/settings/accounts?page=1&pageSize=2', {
      headers: headers(PlatformRoleCode.ServiceStaff),
    });
    assert.equal(forbidden.status, 403, JSON.stringify(forbidden.body));
    assert.equal(forbidden.body.error.code, 'AUTH_PERMISSION_DENIED');
  } finally {
    if (createdAccountIds.length > 0) {
      await prisma.authSession.deleteMany({ where: { accountId: { in: createdAccountIds } } });
      await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: createdAccountIds } } });
      await prisma.authAccount.deleteMany({ where: { id: { in: createdAccountIds } } });
    }
    await app.close();
    if (previousSessionMode === undefined) {
      delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    } else {
      process.env.NUNYI_API_SESSION_SOURCE_MODE = previousSessionMode;
    }
  }
}

void main().then(() => console.log('admin account pagination http contract passed'));
