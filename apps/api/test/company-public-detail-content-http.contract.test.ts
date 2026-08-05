import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';
import {
  resetMockLocationStaticMapProviderState,
  seedMockLocationStaticMapProviderState,
} from '../src/modules/foundation/location/location-static-map.provider';

type PublicDetail = {
  companyId: string;
  address: string;
  workSchedule: { workStartTime?: string; restSchedule?: string } | null;
  benefitCodes: string[];
  introduction: { overview?: string } | null;
  talentDevelopment: { promotionCodes: string[]; moreInfo?: string } | null;
  albumItems: Array<{ albumItemId: string; readUrl: string; mimeType: string; fileSize: number; sortOrder: number }>;
  staticMap:
    | { status: 'ready'; readUrl: string; width: number; height: number; mimeType: 'image/png' }
    | { status: 'unavailable'; reason: 'COMPANY_LOCATION_MISSING' };
};

async function boot(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService; materials: MaterialAccessService }> {
  process.env.NODE_ENV = 'test';
  process.env.NUNYI_API_LOCATION_STATIC_MAP_PROVIDER = 'mock';
  resetMockLocationStaticMapProviderState();
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService), materials: app.get(MaterialAccessService) };
}

async function requestJson<T>(baseUrl: string, path: string): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, body: await response.json() as T };
}

async function createOnboarding(prisma: PrismaService, companyId: string, authStatus: 'approved' | 'platform_pending' | 'rejected') {
  const now = new Date();
  return prisma.companyOnboardingAuditTask.create({
    data: {
      id: `public-company-onboarding-${randomUUID()}`,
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
      uniqueKey: `public-company-${randomUUID()}`,
    },
  });
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  const companyId = `public-company-${randomUUID()}`;
  const emptyCompanyId = `public-company-empty-${randomUUID()}`;
  const pendingCompanyId = `public-company-pending-${randomUUID()}`;
  const rejectedCompanyId = `public-company-rejected-${randomUUID()}`;
  const missingCompanyId = `public-company-missing-${randomUUID()}`;
  const uploadTokens: string[] = [];
  const first = await boot();
  let second: Awaited<ReturnType<typeof boot>> | null = null;

  try {
    await createOnboarding(first.prisma, companyId, 'approved');
    await createOnboarding(first.prisma, emptyCompanyId, 'approved');
    await createOnboarding(first.prisma, pendingCompanyId, 'platform_pending');
    await createOnboarding(first.prisma, rejectedCompanyId, 'rejected');
    await first.prisma.companyProfileContent.create({
      data: {
        companyId,
        address: '杭州市西湖区暖益路 88 号 A 座 8 层',
        longitude: 120.15507,
        latitude: 30.274084,
        coordinateSystem: 'BD-09',
        workSchedule: { workStartTime: '09:00', restSchedule: 'weekends_off' },
        benefitCodes: ['social_insurance_housing_fund'],
        introduction: { overview: '公开公司介绍' },
        talentDevelopment: { promotionCodes: ['career_path'], incentiveCodes: [], trainingCodes: [], moreInfo: '公开人才发展' },
      },
    });
    seedMockLocationStaticMapProviderState([
      { longitude: 120.15507, latitude: 30.274084, width: 640, height: 360, outcome: { type: 'success', body: Buffer.from('static-map-default') } },
    ]);

    const later = first.materials.createDevUploadPreparation({ userId: companyId, fileName: 'later.png', mimeType: 'image/png', fileSize: 3 });
    await new Promise((resolve) => setTimeout(resolve, 1));
    const earlier = first.materials.createDevUploadPreparation({ userId: companyId, fileName: 'earlier.png', mimeType: 'image/png', fileSize: 2 });
    uploadTokens.push(later.uploadToken, earlier.uploadToken);
    first.materials.storeDevUpload(later.uploadToken, companyId, later.fileName, Buffer.from('new'));
    first.materials.storeDevUpload(earlier.uploadToken, companyId, earlier.fileName, Buffer.from('ok'));
    await first.prisma.file.createMany({
      data: [
        { id: later.fileId, fileName: later.fileName, mimeType: later.mimeType, fileSize: later.fileSize, publicUrl: later.fileUrl, ownerType: 'company', ownerId: companyId, purpose: 'company_album' },
        { id: earlier.fileId, fileName: earlier.fileName, mimeType: earlier.mimeType, fileSize: earlier.fileSize, publicUrl: earlier.fileUrl, ownerType: 'company', ownerId: companyId, purpose: 'company_album' },
      ],
    });
    const albumItems = await Promise.all([
      first.prisma.companyAlbumItem.create({ data: { companyId, fileId: later.fileId, uploadToken: later.uploadToken, displayOrder: 1 } }),
      first.prisma.companyAlbumItem.create({ data: { companyId, fileId: earlier.fileId, uploadToken: earlier.uploadToken, displayOrder: 0 } }),
    ]);
    const redirectFileId = `public-company-album-${randomUUID()}`;
    const redirectItem = await first.prisma.companyAlbumItem.create({
      data: {
        companyId,
        uploadToken: `public-company-album-${randomUUID()}`,
        displayOrder: 2,
        file: {
          create: {
            id: redirectFileId,
            fileName: 'provider.png',
            mimeType: 'image/png',
            fileSize: 1,
            publicUrl: 'https://materials.nuanyi.local/public-company/provider.png',
            ownerType: 'company',
            ownerId: companyId,
            purpose: 'company_album',
          },
        },
      },
    });

    const empty = await requestJson<{ success: true; data: PublicDetail }>(first.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(emptyCompanyId)}`);
    assert.equal(empty.status, 200);
    assert.deepEqual(empty.body.data, {
      companyId: emptyCompanyId,
      address: '公开地址',
      workSchedule: null,
      benefitCodes: [],
      introduction: null,
      talentDevelopment: null,
      albumItems: [],
      staticMap: { status: 'unavailable', reason: 'COMPANY_LOCATION_MISSING' },
    });

    const detail = await requestJson<{ success: true; data: PublicDetail }>(first.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}`);
    assert.equal(detail.status, 200);
    assert.equal(detail.body.data.address, '杭州市西湖区暖益路 88 号 A 座 8 层');
    assert.equal(detail.body.data.workSchedule?.workStartTime, '09:00');
    assert.deepEqual(detail.body.data.benefitCodes, ['social_insurance_housing_fund']);
    assert.equal(detail.body.data.introduction?.overview, '公开公司介绍');
    assert.equal(detail.body.data.talentDevelopment?.moreInfo, '公开人才发展');
    assert.deepEqual(detail.body.data.albumItems.map((item) => item.albumItemId), [albumItems[1].id, albumItems[0].id, redirectItem.id]);
    assert.deepEqual(detail.body.data.staticMap, {
      status: 'ready',
      readUrl: `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/static-map?width=640&height=360`,
      width: 640,
      height: 360,
      mimeType: 'image/png',
    });
    assert.equal('updatedAt' in detail.body.data, false);
    assert.equal('longitude' in detail.body.data, false);
    assert.equal('latitude' in detail.body.data, false);
    assert.equal('coordinateSystem' in detail.body.data, false);
    assert.equal('fileId' in detail.body.data.albumItems[0], false);

    const image = await fetch(`${first.baseUrl}${detail.body.data.albumItems[0].readUrl}`);
    assert.equal(image.status, 200);
    assert.equal(image.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await image.arrayBuffer()), Buffer.from('ok'));
    const redirect = await fetch(`${first.baseUrl}${detail.body.data.albumItems[2].readUrl}`, { redirect: 'manual' });
    assert.equal(redirect.status, 302);
    assert.equal(redirect.headers.get('location'), 'https://materials.nuanyi.local/public-company/provider.png');
    const missing = await requestJson<{ success: false; error: { code: string } }>(first.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(missingCompanyId)}`);
    assert.equal(missing.status, 404);
    assert.equal(missing.body.error.code, 'PUBLIC_COMPANY_NOT_FOUND');
    for (const unavailableCompanyId of [pendingCompanyId, rejectedCompanyId]) {
      const unavailable = await requestJson<{ success: false; error: { code: string } }>(first.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(unavailableCompanyId)}`);
      assert.equal(unavailable.status, 404);
      assert.equal(unavailable.body.error.code, 'PUBLIC_COMPANY_NOT_FOUND');
    }

    await first.app.close();
    second = await boot();
    seedMockLocationStaticMapProviderState([
      { longitude: 120.15507, latitude: 30.274084, width: 640, height: 360, outcome: { type: 'success', body: Buffer.from('static-map-default') } },
    ]);
    const reread = await requestJson<{ success: true; data: PublicDetail }>(second.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}`);
    assert.equal(reread.body.data.address, '杭州市西湖区暖益路 88 号 A 座 8 层');
    assert.deepEqual(reread.body.data.albumItems.map((item) => item.sortOrder), [0, 1, 2]);
    const rereadImage = await fetch(`${second.baseUrl}${reread.body.data.albumItems[1].readUrl}`);
    assert.equal(rereadImage.status, 200);
    assert.deepEqual(Buffer.from(await rereadImage.arrayBuffer()), Buffer.from('new'));
  } finally {
    resetMockLocationStaticMapProviderState();
    const prisma = second?.prisma ?? first.prisma;
    await prisma.companyAlbumItem.deleteMany({ where: { companyId } });
    await prisma.file.deleteMany({ where: { ownerId: companyId, purpose: 'company_album' } });
    await prisma.companyProfileContent.deleteMany({ where: { companyId: { in: [companyId, emptyCompanyId] } } });
    await prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: [companyId, emptyCompanyId, pendingCompanyId, rejectedCompanyId] } } });
    for (const token of uploadTokens) first.materials.deleteDevUpload(token);
    await second?.app.close();
    await first.app.close().catch(() => undefined);
    delete process.env.NUNYI_API_LOCATION_STATIC_MAP_PROVIDER;
  }
}

void main().then(() => console.log('company public detail content http contract passed')).catch((error) => { console.error(error); process.exitCode = 1; });
