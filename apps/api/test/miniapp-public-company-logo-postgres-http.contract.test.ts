import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { JobStatus } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';

type PublicCompanyDetail = {
  companyId: string;
  logoFileId?: string;
  logoReadUrl?: string;
  logoThumbnail128Url?: string;
  logoThumbnail256Url?: string;
};

type ApiError = { success: false; error: { code: string } };

async function boot() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService), materials: app.get(MaterialAccessService) };
}

async function requestJson<T>(baseUrl: string, path: string) {
  const response = await fetch(`${baseUrl}${path}`);
  return { status: response.status, body: await response.json() as T };
}

async function createCompanyOnboarding(
  prisma: PrismaService,
  companyId: string,
  authStatus: 'approved' | 'platform_pending',
  logoFileId?: string,
) {
  return prisma.companyOnboardingAuditTask.create({
    data: {
      id: `public-company-logo-task-${randomUUID()}`,
      auditType: 'company_onboarding',
      companyId,
      adminMobile: '13812345678',
      companyName: '公开 Logo 企业',
      unifiedSocialCreditCode: `credit-${randomUUID()}`,
      legalPersonName: '负责人',
      companyNature: 'private',
      industry: 'internet',
      registeredAddress: '杭州市西湖区公开路 1 号',
      accessibilityTags: [],
      recruitmentContactName: '招聘负责人',
      recruitmentContactMobile: '13812345678',
      companyBenefits: [],
      authStatus,
      status: authStatus,
      submittedAt: new Date(),
      latestUpdatedAt: new Date(),
      uniqueKey: `public-company-logo-${randomUUID()}`,
      ...(logoFileId ? { logoFileId } : {}),
    },
  });
}

async function createStoredCompanyFile(
  runtime: Awaited<ReturnType<typeof boot>>,
  companyId: string,
  purpose: 'company_logo' | 'business_license',
  bytes: Buffer,
) {
  const preparation = await runtime.materials.createDevUploadPreparation({
    userId: companyId,
    fileName: `${purpose}.png`,
    mimeType: 'image/png',
    fileSize: bytes.length,
  });
  await runtime.materials.storeDevUpload(preparation.uploadToken, companyId, preparation.fileName, bytes);
  await runtime.prisma.file.create({
    data: {
      id: preparation.fileId,
      fileName: preparation.fileName,
      mimeType: preparation.mimeType,
      fileSize: preparation.fileSize,
      publicUrl: preparation.fileUrl,
      ownerType: 'company',
      ownerId: companyId,
      purpose,
    },
  });
  return preparation;
}

async function createPublishedJob(runtime: Awaited<ReturnType<typeof boot>>, companyId: string, companyName: string, title: string) {
  const now = new Date();
  return runtime.prisma.job.create({
    data: {
      id: `public-company-logo-job-${randomUUID()}`,
      jobGroupId: `public-company-logo-group-${randomUUID()}`,
      companyId,
      companyName,
      title,
      salaryMode: 'range',
      salaryMin: 8000,
      salaryMax: 12000,
      salaryMonths: 12,
      headcount: 1,
      experienceRequirement: '1-3年',
      educationRequirement: '大专',
      tags: [],
      accessibilityTags: [],
      description: '职位 Logo 缩略图合同职位',
      province: '浙江省',
      city: '杭州市',
      district: '西湖区',
      address: '职位 Logo 合同路 1 号',
      latitude: 30.2,
      longitude: 120.1,
      coordinateSystem: 'BD-09',
      status: JobStatus.Published,
      publishedAt: now,
      latestUpdatedAt: now,
      createdAt: now,
      updatedAt: now,
    },
  });
}

async function main() {
  const suffix = randomUUID();
  const companyId = `public-company-logo-${suffix}`;
  const noLogoCompanyId = `public-company-no-logo-${suffix}`;
  const invalidMaterialCompanyId = `public-company-invalid-logo-${suffix}`;
  const pendingCompanyId = `public-company-pending-logo-${suffix}`;
  const legacyCompanyId = `public-company-legacy-logo-${suffix}`;
  const legacyLogoFileId = `file-${legacyCompanyId}`;
  const newLogoJobTitle = `职位 Logo 新图-${suffix}`;
  const legacyLogoJobTitle = `职位 Logo 历史图-${suffix}`;
  const runtime = await boot();

  try {
    const logoBytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNk+A8AAQUBAScY42YAAAAASUVORK5CYII=', 'base64');
    const logo = await createStoredCompanyFile(runtime, companyId, 'company_logo', logoBytes);
    const invalidMaterial = await createStoredCompanyFile(runtime, invalidMaterialCompanyId, 'business_license', logoBytes);
    const pendingLogo = await createStoredCompanyFile(runtime, pendingCompanyId, 'company_logo', logoBytes);
    await runtime.prisma.file.create({
      data: {
        id: legacyLogoFileId,
        fileName: 'legacy-logo.png',
        mimeType: 'image/png',
        fileSize: logoBytes.length,
        publicUrl: `/materials/dev/${legacyCompanyId}/legacy-logo.png`,
        ownerType: 'company',
        ownerId: legacyCompanyId,
        purpose: 'company_logo',
      },
    });
    await runtime.prisma.materialContent.create({
      data: { fileId: legacyLogoFileId, bytes: logoBytes, mimeType: 'image/png' },
    });
    await createCompanyOnboarding(runtime.prisma, companyId, 'approved', logo.fileId);
    await createCompanyOnboarding(runtime.prisma, noLogoCompanyId, 'approved');
    await createCompanyOnboarding(runtime.prisma, invalidMaterialCompanyId, 'approved', invalidMaterial.fileId);
    await createCompanyOnboarding(runtime.prisma, pendingCompanyId, 'platform_pending', pendingLogo.fileId);
    await createCompanyOnboarding(runtime.prisma, legacyCompanyId, 'approved', legacyLogoFileId);
    const newLogoJob = await createPublishedJob(runtime, companyId, '公开 Logo 企业', newLogoJobTitle);
    const legacyLogoJob = await createPublishedJob(runtime, legacyCompanyId, '公开 Logo 企业', legacyLogoJobTitle);

    const detail = await requestJson<{ success: true; data: PublicCompanyDetail }>(runtime.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}`);
    assert.equal(detail.status, 200, JSON.stringify(detail.body));
    assert.equal(detail.body.data.logoFileId, logo.fileId);
    assert.equal(detail.body.data.logoReadUrl, `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/logo/file`);
    assert.equal(detail.body.data.logoThumbnail128Url, `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/logo/thumbnail/128`);
    assert.equal(detail.body.data.logoThumbnail256Url, `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/logo/thumbnail/256`);
    const logoRead = await fetch(`${runtime.baseUrl}${detail.body.data.logoReadUrl}`);
    assert.equal(logoRead.status, 200);
    assert.equal(logoRead.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await logoRead.arrayBuffer()), logoBytes);
    for (const width of [128, 256] as const) {
      const thumbnail = await fetch(`${runtime.baseUrl}${detail.body.data[width === 128 ? 'logoThumbnail128Url' : 'logoThumbnail256Url']}`);
      assert.equal(thumbnail.status, 200);
      assert.equal(thumbnail.headers.get('content-type'), 'image/png');
      assert.ok(Buffer.from(await thumbnail.arrayBuffer()).length > 0);
      assert.equal(await runtime.prisma.materialThumbnail.count({ where: { fileId: logo.fileId, width } }), 1);
    }

    const legacyDetail = await requestJson<{ success: true; data: PublicCompanyDetail }>(runtime.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(legacyCompanyId)}`);
    assert.equal(legacyDetail.status, 200, JSON.stringify(legacyDetail.body));
    assert.equal(legacyDetail.body.data.logoFileId, legacyLogoFileId);
    assert.equal(typeof legacyDetail.body.data.logoReadUrl, 'string');
    assert.equal('logoThumbnail128Url' in legacyDetail.body.data, false);
    assert.equal('logoThumbnail256Url' in legacyDetail.body.data, false);
    const legacyRead = await fetch(`${runtime.baseUrl}${legacyDetail.body.data.logoReadUrl}`);
    assert.equal(legacyRead.status, 200);
    assert.deepEqual(Buffer.from(await legacyRead.arrayBuffer()), logoBytes);

    const jobs = await requestJson<{ success: true; data: { items: PublicCompanyDetail[] } }>(runtime.baseUrl, `/api/v1/miniapp/jobs?keyword=${encodeURIComponent('职位 Logo')}`);
    assert.equal(jobs.status, 200, JSON.stringify(jobs.body));
    const listedNewJob = jobs.body.data.items.find((item) => item.companyId === companyId);
    const listedLegacyJob = jobs.body.data.items.find((item) => item.companyId === legacyCompanyId);
    assert.equal(listedNewJob?.logoReadUrl, `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/logo/file`);
    assert.equal(listedNewJob?.logoThumbnail128Url, `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/logo/thumbnail/128`);
    assert.equal(listedNewJob?.logoThumbnail256Url, `/api/v1/miniapp/companies/${encodeURIComponent(companyId)}/logo/thumbnail/256`);
    assert.equal(listedLegacyJob?.logoReadUrl, `/api/v1/miniapp/companies/${encodeURIComponent(legacyCompanyId)}/logo/file`);
    assert.equal('logoThumbnail128Url' in (listedLegacyJob ?? {}), false);
    assert.equal('logoThumbnail256Url' in (listedLegacyJob ?? {}), false);

    const newJobDetail = await requestJson<{ success: true; data: PublicCompanyDetail }>(runtime.baseUrl, `/api/v1/miniapp/jobs/${newLogoJob.id}`);
    assert.equal(newJobDetail.status, 200, JSON.stringify(newJobDetail.body));
    assert.equal(newJobDetail.body.data.logoReadUrl, listedNewJob?.logoReadUrl);
    assert.equal(newJobDetail.body.data.logoThumbnail128Url, listedNewJob?.logoThumbnail128Url);
    assert.equal(newJobDetail.body.data.logoThumbnail256Url, listedNewJob?.logoThumbnail256Url);
    const jobThumbnail = await fetch(`${runtime.baseUrl}${newJobDetail.body.data.logoThumbnail128Url}`);
    assert.equal(jobThumbnail.status, 200);
    const legacyJobDetail = await requestJson<{ success: true; data: PublicCompanyDetail }>(runtime.baseUrl, `/api/v1/miniapp/jobs/${legacyLogoJob.id}`);
    assert.equal(legacyJobDetail.status, 200, JSON.stringify(legacyJobDetail.body));
    assert.equal(legacyJobDetail.body.data.logoReadUrl, listedLegacyJob?.logoReadUrl);
    assert.equal('logoThumbnail128Url' in legacyJobDetail.body.data, false);
    assert.equal('logoThumbnail256Url' in legacyJobDetail.body.data, false);

    const noLogo = await requestJson<{ success: true; data: PublicCompanyDetail }>(runtime.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(noLogoCompanyId)}`);
    assert.equal(noLogo.status, 200, JSON.stringify(noLogo.body));
    assert.equal('logoFileId' in noLogo.body.data, false);
    assert.equal('logoReadUrl' in noLogo.body.data, false);

    const invalidDetail = await requestJson<{ success: true; data: PublicCompanyDetail }>(runtime.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(invalidMaterialCompanyId)}`);
    assert.equal(invalidDetail.status, 200, JSON.stringify(invalidDetail.body));
    assert.equal('logoFileId' in invalidDetail.body.data, false);
    assert.equal('logoReadUrl' in invalidDetail.body.data, false);
    const invalidRead = await requestJson<ApiError>(runtime.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(invalidMaterialCompanyId)}/logo/file`);
    assert.equal(invalidRead.status, 404, JSON.stringify(invalidRead.body));
    assert.equal(invalidRead.body.error.code, 'PUBLIC_COMPANY_NOT_FOUND');

    const pendingDetail = await requestJson<ApiError>(runtime.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(pendingCompanyId)}`);
    assert.equal(pendingDetail.status, 404, JSON.stringify(pendingDetail.body));
    const pendingRead = await requestJson<ApiError>(runtime.baseUrl, `/api/v1/miniapp/companies/${encodeURIComponent(pendingCompanyId)}/logo/file`);
    assert.equal(pendingRead.status, 404, JSON.stringify(pendingRead.body));
  } finally {
    await runtime.prisma.job.deleteMany({ where: { companyId: { in: [companyId, legacyCompanyId] } } });
    await runtime.prisma.file.deleteMany({ where: { ownerId: { in: [companyId, invalidMaterialCompanyId, pendingCompanyId, legacyCompanyId] } } });
    await runtime.prisma.materialContent.deleteMany({ where: { fileId: { startsWith: `file-${companyId}` } } });
    await runtime.prisma.materialContent.deleteMany({ where: { fileId: { startsWith: `file-${invalidMaterialCompanyId}` } } });
    await runtime.prisma.materialContent.deleteMany({ where: { fileId: { startsWith: `file-${pendingCompanyId}` } } });
    await runtime.prisma.materialThumbnail.deleteMany({ where: { fileId: { startsWith: `file-${companyId}` } } });
    await runtime.prisma.materialThumbnail.deleteMany({ where: { fileId: { startsWith: `file-${invalidMaterialCompanyId}` } } });
    await runtime.prisma.materialThumbnail.deleteMany({ where: { fileId: { startsWith: `file-${pendingCompanyId}` } } });
    await runtime.prisma.materialContent.deleteMany({ where: { fileId: legacyLogoFileId } });
    await runtime.prisma.materialThumbnail.deleteMany({ where: { fileId: legacyLogoFileId } });
    await runtime.prisma.devMaterialUploadSession.deleteMany({ where: { userId: { in: [companyId, invalidMaterialCompanyId, pendingCompanyId] } } });
    await runtime.prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: [companyId, noLogoCompanyId, invalidMaterialCompanyId, pendingCompanyId, legacyCompanyId] } } });
    await runtime.app.close();
  }
}

void main().then(() => console.log('miniapp public company logo PostgreSQL HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
