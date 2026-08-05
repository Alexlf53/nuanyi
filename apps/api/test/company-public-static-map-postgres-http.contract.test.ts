import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import {
  getMockLocationStaticMapCalls,
  resetMockLocationStaticMapProviderState,
  seedMockLocationStaticMapProviderState,
} from '../src/modules/foundation/location/location-static-map.provider';

type PublicCompanyDetailResponse = {
  success: true;
  data: {
    companyId: string;
    staticMap:
      | { status: 'ready'; readUrl: string; width: number; height: number; mimeType: 'image/png' }
      | { status: 'unavailable'; reason: 'COMPANY_LOCATION_MISSING' };
  };
};

type ApiError = {
  success: false;
  error: {
    code: string;
    message: string;
  };
};

async function boot(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NODE_ENV = 'test';
  process.env.NUNYI_API_LOCATION_STATIC_MAP_PROVIDER = 'mock';
  resetMockLocationStaticMapProviderState();
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function requestJson<T>(baseUrl: string, path: string): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, body: await response.json() as T };
}

async function createOnboarding(prisma: PrismaService, companyId: string, authStatus: 'approved' | 'platform_pending') {
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `public-company-static-map-${randomUUID()}`,
      auditType: 'company_onboarding',
      companyId,
      adminMobile: '13812345678',
      companyName: '公开企业',
      companyShortName: '公开企业',
      unifiedSocialCreditCode: `credit-${randomUUID()}`,
      legalPersonName: '负责人',
      companyNature: 'private',
      industry: 'internet',
      registeredAddress: '公开地址',
      accessibilityTags: [],
      recruitmentContactName: '招聘负责人',
      recruitmentContactMobile: '13812345678',
      companyBenefits: [],
      authStatus,
      status: authStatus,
      submittedAt: now,
      latestUpdatedAt: now,
      uniqueKey: `public-company-static-map-${randomUUID()}`,
    },
  });
}

async function main() {
  const publicCompanyId = `public-company-static-map-${randomUUID()}`;
  const noCoordinateCompanyId = `public-company-static-map-empty-${randomUUID()}`;
  const pendingCompanyId = `public-company-static-map-pending-${randomUUID()}`;
  const failingCompanyId = `public-company-static-map-failing-${randomUUID()}`;
  let runtime = await boot();

  try {
    await createOnboarding(runtime.prisma, publicCompanyId, 'approved');
    await createOnboarding(runtime.prisma, noCoordinateCompanyId, 'approved');
    await createOnboarding(runtime.prisma, pendingCompanyId, 'platform_pending');
    await createOnboarding(runtime.prisma, failingCompanyId, 'approved');

    await runtime.prisma.companyProfileContent.createMany({
      data: [
        {
          companyId: publicCompanyId,
          address: '杭州市西湖区暖益路 88 号 A 座 8 层',
          longitude: 120.15507,
          latitude: 30.274084,
          coordinateSystem: 'BD-09',
        },
        {
          companyId: failingCompanyId,
          address: '杭州市西湖区上游失败路 500 号',
          longitude: 120.19999,
          latitude: 30.29999,
          coordinateSystem: 'BD-09',
        },
      ],
    });

    seedMockLocationStaticMapProviderState([
      { longitude: 120.15507, latitude: 30.274084, width: 640, height: 360, outcome: { type: 'success', body: Buffer.from('static-map-default-v1') } },
      { longitude: 120.15507, latitude: 30.274084, width: 320, height: 180, outcome: { type: 'success', body: Buffer.from('static-map-small-v1') } },
      { longitude: 120.16666, latitude: 30.28888, width: 640, height: 360, outcome: { type: 'success', body: Buffer.from('static-map-default-v2') } },
      { longitude: 120.19999, latitude: 30.29999, width: 640, height: 360, outcome: { type: 'upstream_unavailable', message: 'mock static map upstream unavailable' } },
    ]);

    const detail = await requestJson<PublicCompanyDetailResponse>(
      runtime.baseUrl,
      `/api/v1/miniapp/companies/${encodeURIComponent(publicCompanyId)}`,
    );
    assert.equal(detail.status, 200, JSON.stringify(detail.body));
    assert.deepEqual(detail.body.data.staticMap, {
      status: 'ready',
      readUrl: `/api/v1/miniapp/companies/${encodeURIComponent(publicCompanyId)}/static-map?width=640&height=360`,
      width: 640,
      height: 360,
      mimeType: 'image/png',
    });

    const firstImage = await fetch(`${runtime.baseUrl}${detail.body.data.staticMap.status === 'ready' ? detail.body.data.staticMap.readUrl : ''}`);
    assert.equal(firstImage.status, 200);
    assert.equal(firstImage.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await firstImage.arrayBuffer()), Buffer.from('static-map-default-v1'));
    assert.deepEqual(getMockLocationStaticMapCalls().map((item) => `${item.longitude},${item.latitude}:${item.width}x${item.height}`), [
      '120.15507,30.274084:640x360',
    ]);

    const cachedImage = await fetch(`${runtime.baseUrl}${detail.body.data.staticMap.status === 'ready' ? detail.body.data.staticMap.readUrl : ''}`);
    assert.equal(cachedImage.status, 200);
    assert.deepEqual(Buffer.from(await cachedImage.arrayBuffer()), Buffer.from('static-map-default-v1'));
    assert.equal(getMockLocationStaticMapCalls().length, 1);

    const smallImage = await fetch(
      `${runtime.baseUrl}/api/v1/miniapp/companies/${encodeURIComponent(publicCompanyId)}/static-map?width=320&height=180`,
    );
    assert.equal(smallImage.status, 200);
    assert.deepEqual(Buffer.from(await smallImage.arrayBuffer()), Buffer.from('static-map-small-v1'));
    assert.deepEqual(getMockLocationStaticMapCalls().map((item) => `${item.longitude},${item.latitude}:${item.width}x${item.height}`), [
      '120.15507,30.274084:640x360',
      '120.15507,30.274084:320x180',
    ]);

    await runtime.prisma.companyProfileContent.update({
      where: { companyId: publicCompanyId },
      data: {
        address: '杭州市西湖区暖益路 99 号 B 座 9 层',
        longitude: 120.16666,
        latitude: 30.28888,
        coordinateSystem: 'BD-09',
      },
    });

    const updatedImage = await fetch(
      `${runtime.baseUrl}/api/v1/miniapp/companies/${encodeURIComponent(publicCompanyId)}/static-map?width=640&height=360`,
    );
    assert.equal(updatedImage.status, 200);
    assert.deepEqual(Buffer.from(await updatedImage.arrayBuffer()), Buffer.from('static-map-default-v2'));
    assert.deepEqual(getMockLocationStaticMapCalls().map((item) => `${item.longitude},${item.latitude}:${item.width}x${item.height}`), [
      '120.15507,30.274084:640x360',
      '120.15507,30.274084:320x180',
      '120.16666,30.28888:640x360',
    ]);

    const noCoordinateDetail = await requestJson<PublicCompanyDetailResponse>(
      runtime.baseUrl,
      `/api/v1/miniapp/companies/${encodeURIComponent(noCoordinateCompanyId)}`,
    );
    assert.equal(noCoordinateDetail.status, 200, JSON.stringify(noCoordinateDetail.body));
    assert.deepEqual(noCoordinateDetail.body.data.staticMap, {
      status: 'unavailable',
      reason: 'COMPANY_LOCATION_MISSING',
    });

    const noCoordinateImage = await requestJson<ApiError>(
      runtime.baseUrl,
      `/api/v1/miniapp/companies/${encodeURIComponent(noCoordinateCompanyId)}/static-map?width=640&height=360`,
    );
    assert.equal(noCoordinateImage.status, 409, JSON.stringify(noCoordinateImage.body));
    assert.equal(noCoordinateImage.body.error.code, 'PUBLIC_COMPANY_STATIC_MAP_UNAVAILABLE');

    const pendingImage = await requestJson<ApiError>(
      runtime.baseUrl,
      `/api/v1/miniapp/companies/${encodeURIComponent(pendingCompanyId)}/static-map?width=640&height=360`,
    );
    assert.equal(pendingImage.status, 404, JSON.stringify(pendingImage.body));
    assert.equal(pendingImage.body.error.code, 'PUBLIC_COMPANY_NOT_FOUND');

    const failingImage = await requestJson<ApiError>(
      runtime.baseUrl,
      `/api/v1/miniapp/companies/${encodeURIComponent(failingCompanyId)}/static-map?width=640&height=360`,
    );
    assert.equal(failingImage.status, 503, JSON.stringify(failingImage.body));
    assert.equal(failingImage.body.error.code, 'LOCATION_STATIC_MAP_UPSTREAM_UNAVAILABLE');
  } finally {
    resetMockLocationStaticMapProviderState();
    await runtime.prisma.companyProfileContent.deleteMany({
      where: { companyId: { in: [publicCompanyId, noCoordinateCompanyId, pendingCompanyId, failingCompanyId] } },
    });
    await runtime.prisma.companyOnboardingAuditTask.deleteMany({
      where: { companyId: { in: [publicCompanyId, noCoordinateCompanyId, pendingCompanyId, failingCompanyId] } },
    });
    await runtime.app.close().catch(() => undefined);
    delete process.env.NUNYI_API_LOCATION_STATIC_MAP_PROVIDER;
  }
}

void main().then(() => console.log('company public static map postgres http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
