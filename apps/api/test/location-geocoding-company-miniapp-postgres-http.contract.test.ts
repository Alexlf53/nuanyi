import 'reflect-metadata';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import {
  getMockLocationGeocodingCalls,
  resetMockLocationGeocodingProviderState,
  seedMockLocationGeocodingProviderState,
} from '../src/modules/foundation/location/location-geocoding.provider';

type CompanyLocation = {
  address: string;
  longitude: number;
  latitude: number;
  coordinateSystem: 'BD-09';
};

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

const enterpriseHeaders = (token: string) => ({
  'content-type': 'application/json',
  authorization: `Bearer ${token}`,
});

const miniappHeaders = (token: string, userId: string) => ({
  'content-type': 'application/json',
  authorization: `Bearer ${token}`,
  'x-miniapp-session-user-id': userId,
});

async function boot() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NODE_ENV = 'test';
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER = 'mock';
  resetMockLocationGeocodingProviderState();
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, url: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function json<T>(url: string, path: string, init?: RequestInit) {
  const response = await fetch(`${url}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function createEnterpriseSession(prisma: PrismaService, url: string, companyId: string) {
  const phone = `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`;
  const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: 'enterprise_admin' } });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `location-company-${companyId}`,
      phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
    select: { id: true },
  });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await json<{ token: string }>(url, '/api/v1/enterprise/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { token: login.body.token, accountId: account.id };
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
      accountKey: `location-miniapp-${input.userId}`,
      phone: input.phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      userId: input.userId,
      displayName: input.displayName,
    },
    select: { id: true },
  });
  const login = await json<{ token: string; accountId: string; userId: string }>(
    url,
    '/api/v1/miniapp/auth/login/password',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: input.phone, password: '123456' }),
    },
  );
  assert.equal(login.status, 201, JSON.stringify(login.body));
  assert.equal(login.body.accountId, account.id);
  assert.equal(login.body.userId, input.userId);
  return { token: login.body.token, userId: input.userId };
}

async function main() {
  const suffix = randomUUID();
  const companyId = `location-company-${suffix}`;
  const userId = `location-miniapp-${suffix}`;
  const untouchedCompanyId = `location-company-other-${suffix}`;
  let runtime = await boot();
  let restarted: Awaited<ReturnType<typeof boot>> | undefined;

  try {
    const enterprise = await createEnterpriseSession(runtime.prisma, runtime.url, companyId);
    const otherEnterprise = await createEnterpriseSession(runtime.prisma, runtime.url, untouchedCompanyId);
    const miniapp = await createMiniappSession(runtime.prisma, runtime.url, {
      userId,
      phone: `1${String(Date.now()).slice(-10)}`,
      displayName: '坐标候选人',
    });

    const companyAddress = '杭州市西湖区暖益路 88 号 A 座 8 层';
    const miniappAddress = '浙江省杭州市西湖区文三路 90 号';
    const missingAddress = '浙江省杭州市西湖区不存在路 404 号';
    const failingAddress = '浙江省杭州市西湖区上游失败路 500 号';
    seedMockLocationGeocodingProviderState([
      { address: companyAddress, outcome: { type: 'success', longitude: 120.15507, latitude: 30.274084 } },
      { address: miniappAddress, outcome: { type: 'success', longitude: 120.111111, latitude: 30.222222 } },
      { address: missingAddress, outcome: { type: 'not_found' } },
      { address: failingAddress, outcome: { type: 'upstream_unavailable', message: 'mock upstream unavailable' } },
    ]);

    const initialCompany = await json<{ success: true; data: { location: CompanyLocation | null } }>(
      runtime.url,
      '/api/v1/enterprise/company/profile/content',
      { headers: enterpriseHeaders(enterprise.token) },
    );
    assert.equal(initialCompany.status, 200, JSON.stringify(initialCompany.body));
    assert.equal(initialCompany.body.data.location, null);

    const savedCompany = await json<{ success: true; data: { location: CompanyLocation | null } }>(
      runtime.url,
      '/api/v1/enterprise/company/profile/content',
      {
        method: 'PATCH',
        headers: enterpriseHeaders(enterprise.token),
        body: JSON.stringify({
          introduction: { overview: '带坐标的企业地址' },
          location: { address: companyAddress },
        }),
      },
    );
    assert.equal(savedCompany.status, 200, JSON.stringify(savedCompany.body));
    assert.deepEqual(savedCompany.body.data.location, {
      address: companyAddress,
      longitude: 120.15507,
      latitude: 30.274084,
      coordinateSystem: 'BD-09',
    });
    assert.deepEqual(getMockLocationGeocodingCalls().map((item) => item.address), [companyAddress]);

    const savedAgain = await json<{ success: true; data: { location: CompanyLocation | null } }>(
      runtime.url,
      '/api/v1/enterprise/company/profile/content',
      {
        method: 'PATCH',
        headers: enterpriseHeaders(enterprise.token),
        body: JSON.stringify({
          benefitCodes: [],
          location: { address: companyAddress, longitude: 0, latitude: 0, coordinateSystem: 'BD-09' },
        }),
      },
    );
    assert.equal(savedAgain.status, 200, JSON.stringify(savedAgain.body));
    assert.deepEqual(savedAgain.body.data.location, {
      address: companyAddress,
      longitude: 120.15507,
      latitude: 30.274084,
      coordinateSystem: 'BD-09',
    });
    assert.deepEqual(getMockLocationGeocodingCalls().map((item) => item.address), [companyAddress]);

    const missingCompany = await json<{ success: false; error: { code: string; message: string } }>(
      runtime.url,
      '/api/v1/enterprise/company/profile/content',
      {
        method: 'PATCH',
        headers: enterpriseHeaders(enterprise.token),
        body: JSON.stringify({ location: { address: missingAddress } }),
      },
    );
    assert.equal(missingCompany.status, 404, JSON.stringify(missingCompany.body));
    assert.equal(missingCompany.body.error.code, 'LOCATION_GEOCODING_ADDRESS_NOT_FOUND');

    const failedCompany = await json<{ success: false; error: { code: string; message: string } }>(
      runtime.url,
      '/api/v1/enterprise/company/profile/content',
      {
        method: 'PATCH',
        headers: enterpriseHeaders(enterprise.token),
        body: JSON.stringify({ location: { address: failingAddress } }),
      },
    );
    assert.equal(failedCompany.status, 503, JSON.stringify(failedCompany.body));
    assert.equal(failedCompany.body.error.code, 'LOCATION_GEOCODING_UPSTREAM_UNAVAILABLE');

    const unchangedCompany = await json<{ success: true; data: { location: CompanyLocation | null } }>(
      runtime.url,
      '/api/v1/enterprise/company/profile/content',
      { headers: enterpriseHeaders(enterprise.token) },
    );
    assert.equal(unchangedCompany.status, 200, JSON.stringify(unchangedCompany.body));
    assert.deepEqual(unchangedCompany.body.data.location, {
      address: companyAddress,
      longitude: 120.15507,
      latitude: 30.274084,
      coordinateSystem: 'BD-09',
    });

    const isolatedCompany = await json<{ success: true; data: { location: CompanyLocation | null } }>(
      runtime.url,
      '/api/v1/enterprise/company/profile/content',
      { headers: enterpriseHeaders(otherEnterprise.token) },
    );
    assert.equal(isolatedCompany.status, 200, JSON.stringify(isolatedCompany.body));
    assert.equal(isolatedCompany.body.data.location, null);

    const initialMiniapp = await json<{ success: true; data: MiniappAddressProfile | null }>(
      runtime.url,
      '/api/v1/miniapp/profile/address',
      { headers: miniappHeaders(miniapp.token, miniapp.userId) },
    );
    assert.equal(initialMiniapp.status, 200, JSON.stringify(initialMiniapp.body));
    assert.equal(initialMiniapp.body.data, null);

    const savedMiniapp = await json<{ success: true; data: MiniappAddressProfile }>(
      runtime.url,
      '/api/v1/miniapp/profile/address',
      {
        method: 'PUT',
        headers: miniappHeaders(miniapp.token, miniapp.userId),
        body: JSON.stringify({
          province: '浙江省',
          city: '杭州市',
          district: '西湖区',
          detailAddress: '文三路 90 号',
        }),
      },
    );
    assert.equal(savedMiniapp.status, 200, JSON.stringify(savedMiniapp.body));
    assert.deepEqual(savedMiniapp.body.data, {
      address: miniappAddress,
      province: '浙江省',
      city: '杭州市',
      district: '西湖区',
      detailAddress: '文三路 90 号',
      longitude: 120.111111,
      latitude: 30.222222,
      coordinateSystem: 'BD-09',
    });
    assert.deepEqual(getMockLocationGeocodingCalls().map((item) => item.address), [companyAddress, missingAddress, failingAddress, miniappAddress]);

    const rereadMiniapp = await json<{ success: true; data: MiniappAddressProfile | null }>(
      runtime.url,
      '/api/v1/miniapp/profile/address',
      { headers: miniappHeaders(miniapp.token, miniapp.userId) },
    );
    assert.equal(rereadMiniapp.status, 200, JSON.stringify(rereadMiniapp.body));
    assert.deepEqual(rereadMiniapp.body.data, savedMiniapp.body.data);

    await runtime.app.close();
    restarted = await boot();

    const rereadAfterRestart = await json<{ success: true; data: MiniappAddressProfile | null }>(
      restarted.url,
      '/api/v1/miniapp/profile/address',
      { headers: miniappHeaders(miniapp.token, miniapp.userId) },
    );
    assert.equal(rereadAfterRestart.status, 200, JSON.stringify(rereadAfterRestart.body));
    assert.deepEqual(rereadAfterRestart.body.data, savedMiniapp.body.data);
  } finally {
    resetMockLocationGeocodingProviderState();
    const prisma = restarted?.prisma ?? runtime.prisma;
    await prisma.companyProfileContent.deleteMany({ where: { companyId: { in: [companyId, untouchedCompanyId] } } });
    await prisma.candidateProfile.deleteMany({ where: { userId: { in: [userId] } } });
    await prisma.authSession.deleteMany({ where: { OR: [{ companyId: { in: [companyId, untouchedCompanyId] } }, { userId: userId }] } });
    const enterpriseAccounts = await prisma.authAccount.findMany({
      where: { companyId: { in: [companyId, untouchedCompanyId] } },
      select: { id: true },
    });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: enterpriseAccounts.map((item) => item.id) } } });
    await prisma.authAccount.deleteMany({ where: { OR: [{ companyId: { in: [companyId, untouchedCompanyId] } }, { userId: userId }] } });
    await restarted?.app.close();
    await runtime.app.close().catch(() => undefined);
    delete process.env.NUNYI_API_LOCATION_GEOCODING_PROVIDER;
  }
}

void main().then(() => console.log('location geocoding company miniapp postgres http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
