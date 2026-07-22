import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { INestApplication } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const DATABASE_URL = process.env.DATABASE_URL?.trim();

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiErrorBody {
  success: false;
  error: {
    code: string;
    message: string;
  };
}

async function createApp(): Promise<{ app: INestApplication; baseUrl: string; prisma: PrismaService }> {
  assert.ok(DATABASE_URL, 'DATABASE_URL is required');
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function seedMaterialFixtures(prisma: PrismaService, input: {
  disabilityApplicationId: string;
  disabilityAuditTaskId: string;
  disabilityMaterialId: string;
  miniappUserId: string;
  attachmentId: string;
  unassociatedAttachmentId: string;
  applicationId: string;
  jobId: string;
  jobGroupId: string;
  companyId: string;
  companyName: string;
}): Promise<void> {
  const now = new Date();
  await prisma.disabilityCertificationMaterial.deleteMany({ where: { id: input.disabilityMaterialId } });
  await prisma.disabilityCertificationApplication.deleteMany({ where: { id: input.disabilityApplicationId } });
  await prisma.resumeAttachment.deleteMany({ where: { id: input.attachmentId } });
  await prisma.resumeAttachment.deleteMany({ where: { id: input.unassociatedAttachmentId } });
  await prisma.application.deleteMany({ where: { id: input.applicationId } });
  await prisma.job.deleteMany({ where: { id: input.jobId } });

  await prisma.disabilityCertificationApplication.create({
    data: {
      id: input.disabilityApplicationId,
      auditTaskId: input.disabilityAuditTaskId,
      auditType: 'disability_certification',
      userId: input.miniappUserId,
      applicantName: '材料本人',
      applicantMobile: '13700000000',
      applicantMobileMasked: '137****0000',
      applicantRealName: '材料本人',
      disabilityType: '视力残疾',
      disabilityLevel: '二级',
      certificateNumber: '330106199001011234',
      certificateNumberMasked: '330106********1234',
      status: 'platform_pending',
      submittedAt: now,
      latestUpdatedAt: now,
    },
  });
  await prisma.disabilityCertificationMaterial.create({
    data: {
      id: input.disabilityMaterialId,
      applicationId: input.disabilityApplicationId,
      fileName: 'certificate.png',
      fileUrl: `/materials/dev/${encodeURIComponent(input.miniappUserId)}/certificate.png`,
      mimeType: 'image/png',
      fileSize: 1024,
      uploadedAt: now,
    },
  });

  await prisma.job.create({
    data: {
      id: input.jobId,
      jobGroupId: input.jobGroupId,
      companyId: input.companyId,
      companyName: input.companyName,
      title: '受控下载岗位',
      salaryMode: 'monthly',
      salaryMin: 6000,
      salaryMax: 8000,
      salaryMonths: 12,
      headcount: 1,
      experienceRequirement: '不限',
      educationRequirement: '不限',
      description: '材料访问测试岗位',
      province: '浙江省',
      city: '杭州市',
      address: '西湖区测试路 1 号',
      latitude: '30.2740840',
      longitude: '120.1550700',
      status: 'published',
      submittedAt: now,
      reviewedAt: now,
      publishedAt: now,
      latestUpdatedAt: now,
    },
  });

  await prisma.application.create({
    data: {
      id: input.applicationId,
      userId: input.miniappUserId,
      companyId: input.companyId,
      companyName: input.companyName,
      jobId: input.jobId,
      jobGroupId: input.jobGroupId,
      jobTitle: '受控下载岗位',
      resumeSnapshotId: 'resume-material-runtime',
      resumeSnapshot: {
        resumeId: 'resume-material-runtime',
        userId: input.miniappUserId,
        basicInfo: { name: '材料本人', mobile: '13700000000' },
        disabilityInfo: {},
        jobExpectations: [],
        experienceSummary: {
          educationExperiences: [],
          workExperiences: [],
          skills: [],
        },
        accessibilityTags: [],
        attachments: [],
        completenessScore: 100,
        missingRequiredFields: [],
        updatedAt: now.toISOString(),
      },
      status: 'submitted',
      statusSource: 'system',
      submittedAt: now,
    },
  });
  await prisma.resumeAttachment.create({
    data: {
      id: input.attachmentId,
      resumeId: 'resume-material-runtime',
      userId: input.miniappUserId,
      applicationId: input.applicationId,
      fileName: 'resume.pdf',
      fileType: 'application/pdf',
      fileSize: 2048,
      fileUrl: `/materials/dev/${encodeURIComponent(input.miniappUserId)}/resume.pdf`,
      uploadedAt: now,
    },
  });
  await prisma.resumeAttachment.create({
    data: {
      id: input.unassociatedAttachmentId,
      resumeId: 'resume-material-runtime',
      userId: input.miniappUserId,
      applicationId: null,
      fileName: 'resume-unassociated.pdf',
      fileType: 'application/pdf',
      fileSize: 2048,
      fileUrl: `/materials/dev/${encodeURIComponent(input.miniappUserId)}/resume-unassociated.pdf`,
      uploadedAt: now,
    },
  });
}

async function main() {
  const miniappOwnerUserId = `material-user-${Date.now()}`;
  const miniappOtherUserId = `material-user-other-${Date.now()}`;
  const companyId = `material-company-${Date.now()}`;
  const otherCompanyId = `material-company-other-${Date.now()}`;
  const disabilityApplicationId = `disability-material-app-${randomUUID()}`;
  const disabilityAuditTaskId = `disability-material-audit-${randomUUID()}`;
  const disabilityMaterialId = `disability-material-${randomUUID()}`;
  const enterpriseApplicationId = `enterprise-material-app-${randomUUID()}`;
  const jobId = `job-material-${randomUUID()}`;
  const jobGroupId = `job-group-material-${randomUUID()}`;
  const attachmentId = `attachment-material-${randomUUID()}`;
  const unassociatedAttachmentId = `attachment-material-unassociated-${randomUUID()}`;
  const miniappOwnerToken = `miniapp-owner-${randomUUID()}`;
  const miniappOtherToken = `miniapp-other-${randomUUID()}`;
  const enterpriseOwnerToken = `enterprise-owner-${randomUUID()}`;
  const enterpriseOtherToken = `enterprise-other-${randomUUID()}`;
  const adminToken = `admin-material-${randomUUID()}`;
  const originalMode = process.env.NUNYI_API_SESSION_SOURCE_MODE;
  const originalRealSessions = process.env.NUNYI_API_REAL_SESSION_RECORDS;
  const originalSeedFlag = process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;

  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_REAL_SESSION_RECORDS = JSON.stringify({
    [miniappOwnerToken]: { surface: 'miniapp', userId: miniappOwnerUserId },
    [miniappOtherToken]: { surface: 'miniapp', userId: miniappOtherUserId },
    [enterpriseOwnerToken]: { surface: 'enterprise', accountId: 'enterprise-material-owner', companyId },
    [enterpriseOtherToken]: { surface: 'enterprise', accountId: 'enterprise-material-other', companyId: otherCompanyId },
    [adminToken]: { surface: 'admin', accountId: 'admin-material-reader' },
  });

  const runtime = await createApp();
  try {
    await seedMaterialFixtures(runtime.prisma, {
      disabilityApplicationId,
      disabilityAuditTaskId,
      disabilityMaterialId,
      miniappUserId: miniappOwnerUserId,
      attachmentId,
      unassociatedAttachmentId,
      applicationId: enterpriseApplicationId,
      jobId,
      jobGroupId,
      companyId,
      companyName: '受控下载企业',
    });

    const ownerMiniapp = await fetch(`${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(disabilityMaterialId)}/miniapp`, {
      headers: { authorization: `Bearer ${miniappOwnerToken}` },
      redirect: 'manual',
    });
    assert.equal(ownerMiniapp.status, 302);
    assert.equal(
      ownerMiniapp.headers.get('location'),
      `/materials/dev/${encodeURIComponent(miniappOwnerUserId)}/certificate.png`,
    );

    const spoofedMiniappHeader = await fetch(`${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(disabilityMaterialId)}/miniapp`, {
      headers: {
        authorization: `Bearer ${miniappOwnerToken}`,
        'x-miniapp-session-user-id': miniappOtherUserId,
      },
      redirect: 'manual',
    });
    assert.equal(spoofedMiniappHeader.status, 302);
    assert.equal(
      spoofedMiniappHeader.headers.get('location'),
      `/materials/dev/${encodeURIComponent(miniappOwnerUserId)}/certificate.png`,
    );

    const crossMiniapp = await fetch(`${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(disabilityMaterialId)}/miniapp`, {
      headers: { authorization: `Bearer ${miniappOtherToken}` },
      redirect: 'manual',
    });
    assert.equal(crossMiniapp.status, 403);
    assert.deepEqual(await crossMiniapp.json() as ApiErrorBody, {
      success: false,
      error: {
        code: 'MATERIAL_ACCESS_FORBIDDEN',
        message: '无权访问该材料',
      },
    });

    const headerMiniapp = await fetch(`${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(disabilityMaterialId)}/miniapp`, {
      headers: { 'x-miniapp-session-user-id': miniappOwnerUserId },
      redirect: 'manual',
    });
    assert.equal(headerMiniapp.status, 401);
    assert.deepEqual(await headerMiniapp.json() as ApiErrorBody, {
      success: false,
      error: {
        code: 'AUTH_REQUEST_CONTEXT_REQUIRED',
        message: '登录状态已失效',
      },
    });

    const wrongSurface = await fetch(`${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(disabilityMaterialId)}/miniapp`, {
      headers: { authorization: `Bearer ${enterpriseOwnerToken}` },
      redirect: 'manual',
    });
    assert.equal(wrongSurface.status, 401);

    const ownerUnassociatedMiniapp = await fetch(
      `${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(unassociatedAttachmentId)}/miniapp`,
      {
        headers: { authorization: `Bearer ${miniappOwnerToken}` },
        redirect: 'manual',
      },
    );
    assert.equal(ownerUnassociatedMiniapp.status, 302);
    assert.equal(
      ownerUnassociatedMiniapp.headers.get('location'),
      `/materials/dev/${encodeURIComponent(miniappOwnerUserId)}/resume-unassociated.pdf`,
    );

    const crossUnassociatedMiniapp = await fetch(
      `${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(unassociatedAttachmentId)}/miniapp`,
      {
        headers: { authorization: `Bearer ${miniappOtherToken}` },
        redirect: 'manual',
      },
    );
    assert.equal(crossUnassociatedMiniapp.status, 403);
    assert.deepEqual(await crossUnassociatedMiniapp.json() as ApiErrorBody, {
      success: false,
      error: {
        code: 'MATERIAL_ACCESS_FORBIDDEN',
        message: '无权访问该材料',
      },
    });

    const enterpriseUnassociated = await fetch(
      `${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(unassociatedAttachmentId)}/enterprise`,
      {
        headers: { authorization: `Bearer ${enterpriseOwnerToken}` },
        redirect: 'manual',
      },
    );
    assert.equal(enterpriseUnassociated.status, 403);
    assert.deepEqual(await enterpriseUnassociated.json() as ApiErrorBody, {
      success: false,
      error: {
        code: 'MATERIAL_ACCESS_FORBIDDEN',
        message: '无权访问该材料',
      },
    });

    const enterpriseDownload = await fetch(
      `${runtime.baseUrl}/api/v1/enterprise/applications/attachments/${encodeURIComponent(attachmentId)}/download`,
      {
        headers: { authorization: `Bearer ${enterpriseOwnerToken}` },
      },
    );
    assert.equal(enterpriseDownload.status, 200);
    assert.deepEqual(await enterpriseDownload.json() as ApiSuccess<{ attachmentId: string; downloadUrl: string }>, {
      success: true,
      data: {
        attachmentId,
        downloadUrl: `/api/v1/materials/${encodeURIComponent(attachmentId)}/enterprise`,
      },
    });

    const ownerEnterprise = await fetch(`${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(attachmentId)}/enterprise`, {
      headers: { authorization: `Bearer ${enterpriseOwnerToken}` },
      redirect: 'manual',
    });
    assert.equal(ownerEnterprise.status, 302);
    assert.equal(
      ownerEnterprise.headers.get('location'),
      `/materials/dev/${encodeURIComponent(miniappOwnerUserId)}/resume.pdf`,
    );

    const adminRead = await fetch(`${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(disabilityMaterialId)}/admin`, {
      headers: { authorization: `Bearer ${adminToken}` },
      redirect: 'manual',
    });
    assert.equal(adminRead.status, 302);

    const crossEnterprise = await fetch(`${runtime.baseUrl}/api/v1/materials/${encodeURIComponent(attachmentId)}/enterprise`, {
      headers: { authorization: `Bearer ${enterpriseOtherToken}` },
      redirect: 'manual',
    });
    assert.equal(crossEnterprise.status, 403);
    assert.deepEqual(await crossEnterprise.json() as ApiErrorBody, {
      success: false,
      error: {
        code: 'MATERIAL_ACCESS_FORBIDDEN',
        message: '无权访问该材料',
      },
    });
  } finally {
    await runtime.app.close();
    process.env.NUNYI_API_SESSION_SOURCE_MODE = originalMode;
    process.env.NUNYI_API_REAL_SESSION_RECORDS = originalRealSessions;
    process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = originalSeedFlag;
  }
}

void main().then(() => {
  console.log('material access runtime http contract passed');
}).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
