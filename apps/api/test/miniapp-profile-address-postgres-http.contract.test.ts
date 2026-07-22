import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { request as httpRequest } from 'node:http';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';

type MiniappAddressProfile = {
  address: string;
  province?: string;
  city?: string;
  district?: string;
  detailAddress?: string;
  longitude: number;
  latitude: number;
  coordinateSystem: 'BD-09';
};

type MiniappAddressReadback = MiniappAddressProfile | null;

function authHeaders(token: string, userId: string, extra: Record<string, string> = {}) {
  return {
    'content-type': 'application/json',
    authorization: `Bearer ${token}`,
    'x-miniapp-session-user-id': userId,
    ...extra,
  };
}

async function boot() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, url: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function json<T>(url: string, path: string, init?: RequestInit) {
  const response = await fetch(`${url}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function rawJson<T>(url: string, path: string, init?: { method?: string; headers?: Record<string, string>; body?: string }) {
  const target = new URL(url);
  const headers = {
    ...(init?.headers ?? {}),
    ...(init?.body ? { 'content-length': String(Buffer.byteLength(init.body)) } : {}),
  };
  return await new Promise<{ status: number; body: T }>((resolve, reject) => {
    const request = httpRequest(
      {
        protocol: target.protocol,
        hostname: target.hostname,
        port: target.port,
        method: init?.method ?? 'GET',
        path,
        headers,
      },
      (response) => {
        const chunks: Buffer[] = [];
        response.on('data', (chunk) => chunks.push(Buffer.from(chunk)));
        response.on('end', () => {
          try {
            resolve({
              status: response.statusCode ?? 0,
              body: JSON.parse(Buffer.concat(chunks).toString('utf8')) as T,
            });
          } catch (error) {
            reject(error);
          }
        });
      },
    );
    request.on('error', reject);
    if (init?.body) {
      request.write(init.body);
    }
    request.end();
  });
}

async function createMiniappSession(
  prisma: PrismaService,
  url: string,
  input: { userId: string; phone: string; displayName: string },
) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'miniapp',
      accountKey: `miniapp-location-${input.userId}`,
      phone: input.phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      userId: input.userId,
      displayName: input.displayName,
    },
    select: { id: true },
  });
  const login = await json<{ token: string; accountId: string; userId: string }>(url, '/api/v1/miniapp/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: input.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  assert.equal(login.body.accountId, account.id);
  assert.equal(login.body.userId, input.userId);
  return { token: login.body.token, accountId: account.id, userId: input.userId };
}

async function main() {
  const suffix = randomUUID();
  const userA = `miniapp-location-a-${suffix}`;
  const userB = `miniapp-location-b-${suffix}`;
  const phoneA = `1${String(Date.now()).slice(-10)}`;
  const phoneB = `1${String(Date.now() + 1).slice(-10)}`;
  let first = await boot();
  let second: Awaited<ReturnType<typeof boot>> | undefined;

  try {
    const sessionA = await createMiniappSession(first.prisma, first.url, {
      userId: userA,
      phone: phoneA,
      displayName: '地址候选人 A',
    });
    const sessionB = await createMiniappSession(first.prisma, first.url, {
      userId: userB,
      phone: phoneB,
      displayName: '地址候选人 B',
    });

    const initialA = await json<{ success: true; data: MiniappAddressReadback }>(
      first.url,
      '/api/v1/miniapp/profile/address',
      { headers: authHeaders(sessionA.token, sessionA.userId, { 'content-type': 'application/json' }) },
    );
    assert.equal(initialA.status, 200, JSON.stringify(initialA.body));
    assert.equal(initialA.body.data, null);

    const legacyAnonymous = await rawJson<{ success: false; error?: { code?: string; message?: string } }>(
      first.url,
      '/api/v1/miniapp/resume/../address',
    );
    assert.equal(legacyAnonymous.status, 401, JSON.stringify(legacyAnonymous.body));
    assert.equal(legacyAnonymous.body.error?.code, 'AUTH_REQUEST_CONTEXT_REQUIRED');

    const savedA = await json<{ success: true; data: MiniappAddressProfile }>(
      first.url,
      '/api/v1/miniapp/profile/address',
      {
        method: 'PUT',
        headers: authHeaders(sessionA.token, sessionA.userId),
        body: JSON.stringify({
          province: '浙江省',
          city: '杭州市',
          district: '西湖区',
          detailAddress: '文三路 90 号',
          longitude: 120.111111,
          latitude: 30.222222,
          coordinateSystem: 'BD-09',
        }),
      },
    );
    assert.equal(savedA.status, 200, JSON.stringify(savedA.body));
    assert.deepEqual(savedA.body.data, {
      address: '浙江省杭州市西湖区文三路 90 号',
      province: '浙江省',
      city: '杭州市',
      district: '西湖区',
      detailAddress: '文三路 90 号',
      longitude: 120.111111,
      latitude: 30.222222,
      coordinateSystem: 'BD-09',
    });

    const savedB = await json<{ success: true; data: MiniappAddressProfile }>(
      first.url,
      '/api/v1/miniapp/profile/address',
      {
        method: 'PUT',
        headers: authHeaders(sessionB.token, sessionB.userId),
        body: JSON.stringify({
          province: '浙江省',
          city: '绍兴市',
          district: '越城区',
          detailAddress: '解放大道 18 号',
          longitude: 120.585289,
          latitude: 29.995762,
          coordinateSystem: 'BD-09',
        }),
      },
    );
    assert.equal(savedB.status, 200, JSON.stringify(savedB.body));

    const forgedLegacyWrite = await rawJson<{ success: true; data: MiniappAddressProfile }>(
      first.url,
      '/api/v1/miniapp/resume/../address',
      {
        method: 'PUT',
        headers: authHeaders(sessionA.token, sessionB.userId),
        body: JSON.stringify({
          address: '浙江省杭州市余杭区闲林街道 9 号',
          longitude: 120.017781,
          latitude: 30.241546,
          coordinateSystem: 'BD-09',
        }),
      },
    );
    assert.equal(forgedLegacyWrite.status, 200, JSON.stringify(forgedLegacyWrite.body));
    assert.deepEqual(forgedLegacyWrite.body.data, {
      address: '浙江省杭州市余杭区闲林街道 9 号',
      longitude: 120.017781,
      latitude: 30.241546,
      coordinateSystem: 'BD-09',
    });

    const readA = await json<{ success: true; data: MiniappAddressReadback }>(
      first.url,
      '/api/v1/miniapp/profile/address',
      { headers: authHeaders(sessionA.token, sessionA.userId, { 'content-type': 'application/json' }) },
    );
    assert.equal(readA.status, 200, JSON.stringify(readA.body));
    assert.deepEqual(readA.body.data, forgedLegacyWrite.body.data);

    const readB = await json<{ success: true; data: MiniappAddressReadback }>(
      first.url,
      '/api/v1/miniapp/profile/address',
      { headers: authHeaders(sessionB.token, sessionB.userId, { 'content-type': 'application/json' }) },
    );
    assert.equal(readB.status, 200, JSON.stringify(readB.body));
    assert.deepEqual(readB.body.data, savedB.body.data);

    const persisted = await first.prisma.candidateProfile.findUniqueOrThrow({
      where: { userId: userA },
      select: { resume: true },
    });
    const currentAddress = (persisted.resume as { currentAddress?: MiniappAddressProfile }).currentAddress;
    assert.ok(currentAddress);
    assert.deepEqual(currentAddress, forgedLegacyWrite.body.data);

    const forgedLegacyRead = await rawJson<{ success: true; data: MiniappAddressReadback }>(
      first.url,
      '/api/v1/miniapp/resume/../address',
      { headers: authHeaders(sessionA.token, sessionB.userId, { 'content-type': 'application/json' }) },
    );
    assert.equal(forgedLegacyRead.status, 200, JSON.stringify(forgedLegacyRead.body));
    assert.deepEqual(forgedLegacyRead.body.data, forgedLegacyWrite.body.data);

    await first.app.close();
    second = await boot();

    const reread = await rawJson<{ success: true; data: MiniappAddressReadback }>(
      second.url,
      '/api/v1/miniapp/resume/../address',
      { headers: authHeaders(sessionA.token, sessionB.userId, { 'content-type': 'application/json' }) },
    );
    assert.equal(reread.status, 200, JSON.stringify(reread.body));
    assert.deepEqual(reread.body.data, forgedLegacyWrite.body.data);
  } finally {
    const prisma = second?.prisma ?? first.prisma;
    await prisma.candidateProfile.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.authSession.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await prisma.authAccount.deleteMany({ where: { userId: { in: [userA, userB] } } });
    await second?.app.close();
    await first.app.close().catch(() => undefined);
  }
}

void main().then(() => console.log('miniapp profile address postgres http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
