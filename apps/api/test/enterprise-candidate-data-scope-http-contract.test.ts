import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { MaterialAccessService } from '../src/modules/foundation/files/material-access.service';

const pngBytes = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL7OwAAAABJRU5ErkJggg==', 'base64');

interface ApiErrorBody {
  success: false;
  error: { code: string; message: string };
}

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function boot() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return {
    app,
    baseUrl: await app.getUrl(),
    prisma: app.get(PrismaService),
    materialAccessService: app.get(MaterialAccessService),
  };
}

async function enterpriseToken(prisma: PrismaService, baseUrl: string, companyId: string) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `candidate-scope-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });
  const role = await prisma.rbacRole.findFirstOrThrow({
    where: { surface: 'enterprise', code: 'enterprise_admin' },
  });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });

  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

function jobData(id: string, companyId: string, jobCatalogLeafId: string) {
  return {
    id,
    jobGroupId: `group-${id}`,
    companyId,
    companyName: '候选人范围合同企业',
    publisherAccountId: `publisher-${companyId}`,
    title: '客服专员',
    jobCatalogLeafId,
    standardJobCode: 'OCC-CS-001',
    standardJobName: '售后客服专员',
    salaryMode: 'range',
    salaryMin: 5000,
    salaryMax: 8000,
    salaryMonths: 12,
    headcount: 1,
    experienceRequirement: '不限',
    educationRequirement: '不限',
    tags: [],
    accessibilityTags: [],
    benefits: [],
    description: '候选人数据范围 HTTP 合同职位。',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '测试路 1 号',
    latitude: 30.2,
    longitude: 120.1,
    coordinateSystem: 'BD-09',
    status: 'published',
    rejectReason: null,
    submittedAt: new Date('2026-07-23T07:00:00.000Z'),
    reviewedAt: new Date('2026-07-23T07:30:00.000Z'),
    publishedAt: new Date('2026-07-23T08:00:00.000Z'),
    offlineAt: null,
    currentAuditTaskId: null,
    latestUpdatedAt: new Date('2026-07-23T09:00:00.000Z'),
  };
}

export async function runEnterpriseCandidateDataScopeHttpContract() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const suffix = randomUUID();
  const companyId = `candidate-scope-company-${suffix}`;
  const otherCompanyId = `candidate-scope-other-${suffix}`;
  const jobId = `candidate-scope-job-${suffix}`;
  const applicationId = `candidate-scope-application-${suffix}`;
  const candidateId = `candidate-scope-user-${suffix}`;
  const runtime = await boot();
  const accounts: string[] = [];

  try {
    const owner = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyId);
    const other = await enterpriseToken(runtime.prisma, runtime.baseUrl, otherCompanyId);
    accounts.push(owner.accountId, other.accountId);
    await approveCompany(runtime.prisma, companyId);
    await approveCompany(runtime.prisma, otherCompanyId);
    await runtime.prisma.companyMemberProfile.create({ data: { companyId, tierCode: 'super', tierUpdatedAt: new Date() } });
    await runtime.prisma.candidateProfile.create({ data: {
      userId: candidateId,
      resume: { resumeId: `resume-${suffix}`, userId: candidateId, basicInfo: { name: '投递范围候选人', mobile: '13812345678', wechat: 'linxiaonuan' }, disabilityInfo: {}, jobExpectations: [{ expectationId: 'expectation-1', title: '客服专员', standardJobCode: 'OCC-CS-001', cities: ['杭州市'] }], experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] }, accessibilityTags: [], attachments: [], completenessScore: 100, missingRequiredFields: [], updatedAt: '2026-07-23T09:00:00.000Z' },
    } });
    const catalogLeaf = await runtime.prisma.jobCatalogLeaf.findUniqueOrThrow({
      where: { id: 'JC-001-001-001' },
      select: { id: true, level1Name: true, level2Name: true, name: true },
    });
    await runtime.prisma.miniappJobExpectation.create({
      data: {
        userId: candidateId,
        title: '客服专员',
        standardJobCode: 'OCC-CS-001',
        standardJobName: catalogLeaf.name,
        jobCatalogLeafId: catalogLeaf.id,
        jobCatalogLevel1Name: catalogLeaf.level1Name,
        jobCatalogLevel2Name: catalogLeaf.level2Name,
        cities: ['杭州市'],
        isCurrent: true,
      },
    });
    await runtime.prisma.job.create({ data: jobData(jobId, companyId, catalogLeaf.id) });
    await runtime.prisma.application.create({
      data: {
        id: applicationId,
        userId: candidateId,
        companyId,
        companyName: '候选人范围合同企业',
        jobId,
        jobGroupId: `group-${jobId}`,
        jobTitle: '客服专员',
        jobSnapshot: {},
        resumeSnapshotId: `resume-${suffix}`,
        resumeSnapshot: {
          resumeId: `resume-${suffix}`,
          userId: candidateId,
          basicInfo: { name: '投递范围候选人', mobile: '13812345678', wechat: 'linxiaonuan', highestEducation: '大专', workYears: '1-3年' },
          disabilityInfo: {},
          jobExpectations: [{ expectationId: 'expectation-1', title: '客服专员', cities: ['杭州市'] }],
          experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] },
          accessibilityTags: [],
          attachments: [],
          completenessScore: 100,
          missingRequiredFields: [],
          updatedAt: '2026-07-23T09:00:00.000Z',
        },
        status: 'submitted',
        statusSource: 'miniapp',
        sourceOperator: null,
        submittedAt: new Date('2026-07-23T09:00:00.000Z'),
        viewedAt: null,
      },
    });
    const avatar = await runtime.materialAccessService.createDevUploadPreparation({
      userId: candidateId,
      fileName: 'avatar.png',
      mimeType: 'image/png',
      fileSize: pngBytes.length,
    });
    runtime.materialAccessService.storeDevUpload(
      avatar.uploadToken,
      candidateId,
      avatar.fileName,
      pngBytes,
    );
    await runtime.prisma.file.create({
      data: {
        id: `miniapp-profile-avatar-${candidateId}`,
        fileName: avatar.fileName,
        mimeType: avatar.mimeType,
        fileSize: avatar.fileSize,
        publicUrl: avatar.fileUrl,
        ownerType: 'user',
        ownerId: candidateId,
        purpose: 'profile_avatar',
      },
    });
    await runtime.prisma.materialContent.create({ data: { fileId: `miniapp-profile-avatar-${candidateId}`, bytes: pngBytes, mimeType: 'image/png' } });

    const ownerApplicationDetail = await request<{ success: true; data: { resumeSnapshot: { basicInfo: { avatarUrl?: string } } } }>(
      runtime.baseUrl,
      `/api/v1/enterprise/applications/${applicationId}`,
      { headers: { authorization: `Bearer ${owner.token}` } },
    );
    assert.equal(ownerApplicationDetail.status, 200, JSON.stringify(ownerApplicationDetail.body));
    assert.equal(ownerApplicationDetail.body.data.resumeSnapshot.basicInfo.mobile, '138********');
    assert.equal(ownerApplicationDetail.body.data.resumeSnapshot.basicInfo.wechat, 'lin********');
    const avatarUrl = ownerApplicationDetail.body.data.resumeSnapshot.basicInfo.avatarUrl;
    assert.equal(avatarUrl, `/api/v1/materials/miniapp-profile-avatar-${candidateId}/enterprise`);
    const avatarRead = await fetch(`${runtime.baseUrl}${avatarUrl}`, {
      headers: { authorization: `Bearer ${owner.token}` },
    });
    assert.equal(avatarRead.status, 200);
    assert.equal(avatarRead.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await avatarRead.arrayBuffer()), pngBytes);

    await runtime.prisma.file.delete({ where: { id: `miniapp-profile-avatar-${candidateId}` } });
    const noAvatarDetail = await request<{ success: true; data: { resumeSnapshot: { basicInfo: { avatarUrl?: string } } } }>(
      runtime.baseUrl,
      `/api/v1/enterprise/applications/${applicationId}`,
      { headers: { authorization: `Bearer ${owner.token}` } },
    );
    assert.equal(noAvatarDetail.status, 200, JSON.stringify(noAvatarDetail.body));
    assert.equal(noAvatarDetail.body.data.resumeSnapshot.basicInfo.avatarUrl, undefined);

    const revealedContact = await request<{ data: { value: string } }>(runtime.baseUrl, `/api/v1/enterprise/candidates/${candidateId}/contact?field=mobile`, { headers: { authorization: `Bearer ${owner.token}` } });
    assert.equal(revealedContact.status, 200, JSON.stringify(revealedContact.body));
    assert.equal(revealedContact.body.data.value, '13812345678');
    const anonymousContact = await request<ApiErrorBody>(runtime.baseUrl, `/api/v1/enterprise/candidates/${candidateId}/contact?field=mobile`);
    assert.equal(anonymousContact.status, 401);
    const crossCompanyContact = await request<ApiErrorBody>(runtime.baseUrl, `/api/v1/enterprise/candidates/${candidateId}/contact?field=wechat`, { headers: { authorization: `Bearer ${other.token}` } });
    assert.equal(crossCompanyContact.status, 403);
    await runtime.prisma.companyMemberProfile.update({ where: { companyId }, data: { tierCode: 'normal' } });
    const ordinaryContact = await request<ApiErrorBody>(runtime.baseUrl, `/api/v1/enterprise/candidates/${candidateId}/contact?field=wechat`, { headers: { authorization: `Bearer ${owner.token}` } });
    assert.equal(ordinaryContact.status, 403);
    await runtime.prisma.companyMemberProfile.update({ where: { companyId }, data: { tierCode: 'diamond' } });
    const diamondContact = await request<ApiErrorBody>(runtime.baseUrl, `/api/v1/enterprise/candidates/${candidateId}/contact?field=wechat`, { headers: { authorization: `Bearer ${owner.token}` } });
    assert.equal(diamondContact.status, 403);
    await runtime.prisma.companyMemberProfile.update({ where: { companyId }, data: { tierCode: 'super' } });
    const invalidContact = await request<ApiErrorBody>(runtime.baseUrl, `/api/v1/enterprise/candidates/${candidateId}/contact?field=name`, { headers: { authorization: `Bearer ${owner.token}` } });
    assert.equal(invalidContact.status, 400);

    const ownerList = await request<{ data: { items: Array<{ candidateId: string }> } }>(
      runtime.baseUrl,
      '/api/v1/enterprise/candidates?page=1&pageSize=10',
      { headers: { authorization: `Bearer ${owner.token}` } },
    );
    assert.equal(ownerList.status, 200, JSON.stringify(ownerList.body));
    assert.deepEqual(ownerList.body.data.items.map((item) => item.candidateId), [candidateId]);

    const byJobDetail = await request<{ data: { mobile?: string; wechat?: string } }>(runtime.baseUrl, `/api/v1/enterprise/candidates/by-job/${candidateId}`, { headers: { authorization: `Bearer ${owner.token}` } });
    assert.equal(byJobDetail.status, 200, JSON.stringify(byJobDetail.body));
    assert.equal(byJobDetail.body.data.mobile, '138********');
    assert.equal(byJobDetail.body.data.wechat, 'lin********');

    const crossCompanyDetail = await request<ApiErrorBody>(
      runtime.baseUrl,
      `/api/v1/enterprise/candidates/${candidateId}`,
      { headers: { authorization: `Bearer ${other.token}` } },
    );
    assert.equal(crossCompanyDetail.status, 403);
    assert.deepEqual(crossCompanyDetail.body, {
      success: false,
      error: { code: 'AUTH_DATA_SCOPE_DENIED', message: '无权操作当前数据' },
    });

    const missingDetail = await request<ApiErrorBody>(
      runtime.baseUrl,
      '/api/v1/enterprise/candidates/missing-candidate',
      { headers: { authorization: `Bearer ${owner.token}` } },
    );
    assert.equal(missingDetail.status, 404);
  } finally {
    await runtime.prisma.file.deleteMany({ where: { id: { contains: candidateId } } });
    await runtime.prisma.materialContent.deleteMany({ where: { fileId: { contains: candidateId } } });
    await runtime.prisma.application.deleteMany({ where: { id: applicationId } });
    await runtime.prisma.candidateProfile.deleteMany({ where: { userId: candidateId } });
    await runtime.prisma.companyMemberProfile.deleteMany({ where: { companyId: companyId } });
    await runtime.prisma.job.deleteMany({ where: { id: jobId } });
    await runtime.prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: [companyId, otherCompanyId] } } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accounts } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

async function approveCompany(prisma: PrismaService, companyId: string): Promise<void> {
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({
    data: {
      id: `candidate-scope-onboarding-${companyId}`,
      auditType: 'company_onboarding',
      companyId,
      adminMobile: '13800138000',
      companyName: '候选人范围合同企业',
      companyShortName: null,
      unifiedSocialCreditCode: `91330100${randomUUID().replace(/-/g, '').slice(0, 10)}`,
      legalPersonName: '认证负责人',
      companyNature: '民营企业',
      companySize: '20-99人',
      industry: '互联网/软件/信息技术',
      registeredAddress: '杭州市西湖区',
      accessibilityTags: [],
      recruitmentContactName: '认证联系人',
      recruitmentContactMobile: '13800138000',
      companyBenefits: [],
      authStatus: 'approved',
      status: 'approved',
      rejectReason: null,
      submittedAt: now,
      reviewedAt: now,
      latestUpdatedAt: now,
      uniqueKey: `candidate-scope-onboarding-${companyId}`,
      reviewerId: 'candidate-scope-reviewer',
    },
  });
}

if (process.argv[1]?.endsWith('enterprise-candidate-data-scope-http-contract.test.ts')) {
  void runEnterpriseCandidateDataScopeHttpContract().then(() => {
    console.log('enterprise candidate data scope http contract passed');
  }).catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
