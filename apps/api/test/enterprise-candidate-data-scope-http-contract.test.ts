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
      displayName: '企业审核操作人',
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

async function miniappToken(prisma: PrismaService, baseUrl: string, userId: string) {
  const password = createPasswordHash('123456');
  const phone = `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`;
  await prisma.authAccount.create({
    data: {
      surface: 'miniapp',
      accountKey: userId,
      userId,
      phone,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
    },
  });
  const login = await request<{ token: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return login.body.token;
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
  const snapshotCandidateId = `candidate-scope-snapshot-user-${suffix}`;
  const snapshotJobId = `candidate-scope-snapshot-job-${suffix}`;
  const runtime = await boot();
  const accounts: string[] = [];
  let snapshotApplicationId: string | undefined;

  try {
    const owner = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyId);
    const other = await enterpriseToken(runtime.prisma, runtime.baseUrl, otherCompanyId);
    const snapshotMiniappToken = await miniappToken(runtime.prisma, runtime.baseUrl, snapshotCandidateId);
    const snapshotAccount = await runtime.prisma.authAccount.findUniqueOrThrow({ where: { accountKey: snapshotCandidateId } });
    accounts.push(owner.accountId, other.accountId, snapshotAccount.id);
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
    await runtime.prisma.candidateProfile.create({ data: {
      userId: snapshotCandidateId,
      resume: { resumeId: `resume-snapshot-${suffix}`, userId: snapshotCandidateId, basicInfo: { name: '快照合同候选人' }, disabilityInfo: { disabilityAuthStatus: 'approved' }, jobExpectations: [], experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] }, accessibilityTags: [], attachments: [], completenessScore: 100, missingRequiredFields: [], updatedAt: '2026-07-23T09:00:00.000Z' },
    } });
    await runtime.prisma.disabilityCertificationApplication.create({ data: {
      id: `snapshot-certification-${suffix}`,
      auditTaskId: `snapshot-certification-task-${suffix}`,
      auditType: 'disability_certificate',
      userId: snapshotCandidateId,
      applicantName: '快照合同候选人',
      applicantRealName: '快照合同候选人',
      disabilityType: '视力残疾',
      disabilityLevel: '三级',
      certificateNumber: `snapshot-cert-${suffix}`,
      certificateNumberMasked: 'snapshot-cert',
      status: 'approved',
      submittedAt: new Date('2026-07-23T08:00:00.000Z'),
      reviewedAt: new Date('2026-07-23T08:30:00.000Z'),
      latestUpdatedAt: new Date('2026-07-23T08:30:00.000Z'),
    } });
    await runtime.prisma.miniappJobExpectation.create({
      data: {
        userId: snapshotCandidateId,
        title: '快照正式期望',
        standardJobCode: 'OCC-CS-001',
        standardJobName: catalogLeaf.name,
        jobCatalogLeafId: catalogLeaf.id,
        jobCatalogLevel1Name: catalogLeaf.level1Name,
        jobCatalogLevel2Name: catalogLeaf.level2Name,
        provinceCode: '330000',
        provinceName: '浙江省',
        cityCode: '330100',
        cityName: '杭州市',
        cities: ['杭州市'],
        salaryMin: 5000,
        salaryMax: 8000,
        industries: ['互联网'],
        isCurrent: true,
      },
    });
    await runtime.prisma.job.create({ data: jobData(snapshotJobId, companyId, catalogLeaf.id) });
    const snapshotApplication = await request<{ data: { applicationId: string } }>(runtime.baseUrl, '/api/v1/miniapp/applications', {
      method: 'POST',
      headers: { authorization: `Bearer ${snapshotMiniappToken}`, 'content-type': 'application/json' },
      body: JSON.stringify({ jobId: snapshotJobId }),
    });
    assert.equal(snapshotApplication.status, 201, JSON.stringify(snapshotApplication.body));
    snapshotApplicationId = snapshotApplication.body.data.applicationId;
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
        id: `avatar-file-${candidateId}-${suffix}`,
        fileName: avatar.fileName,
        mimeType: avatar.mimeType,
        fileSize: avatar.fileSize,
        publicUrl: avatar.fileUrl,
        ownerType: 'user',
        ownerId: candidateId,
        purpose: 'profile_avatar',
      },
    });
    await runtime.prisma.materialContent.create({ data: { fileId: `avatar-file-${candidateId}-${suffix}`, bytes: pngBytes, mimeType: 'image/png' } });

    const ownerApplicationDetail = await request<{ success: true; data: { resumeSnapshot: { basicInfo: { avatarUrl?: string } } } }>(
      runtime.baseUrl,
      `/api/v1/enterprise/applications/${applicationId}`,
      { headers: { authorization: `Bearer ${owner.token}` } },
    );
    assert.equal(ownerApplicationDetail.status, 200, JSON.stringify(ownerApplicationDetail.body));
    assert.equal(ownerApplicationDetail.body.data.resumeSnapshot.basicInfo.mobile, '138********');
    assert.equal(ownerApplicationDetail.body.data.resumeSnapshot.basicInfo.wechat, 'lin********');
    const avatarUrl = ownerApplicationDetail.body.data.resumeSnapshot.basicInfo.avatarUrl;
    assert.equal(avatarUrl, `/api/v1/materials/avatar-file-${candidateId}-${suffix}/enterprise`);
    const avatarRead = await fetch(`${runtime.baseUrl}${avatarUrl}`, {
      headers: { authorization: `Bearer ${owner.token}` },
    });
    assert.equal(avatarRead.status, 200);
    assert.equal(avatarRead.headers.get('content-type'), 'image/png');
    assert.deepEqual(Buffer.from(await avatarRead.arrayBuffer()), pngBytes);

    const markedViewed = await request(runtime.baseUrl, `/api/v1/enterprise/applications/${applicationId}/actions/mark-viewed`, {
      method: 'POST',
      headers: { authorization: `Bearer ${owner.token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ remark: '企业查看简历' }),
    });
    assert.equal(markedViewed.status, 201, JSON.stringify(markedViewed.body));
    const viewedDetail = await request<{ data: { statusHistory: Array<{ operatorId?: string; operatorName?: string }> } }>(
      runtime.baseUrl,
      `/api/v1/enterprise/applications/${applicationId}`,
      { headers: { authorization: `Bearer ${owner.token}` } },
    );
    assert.equal(viewedDetail.status, 200, JSON.stringify(viewedDetail.body));
    assert.equal(viewedDetail.body.data.statusHistory.at(-1)?.operatorId, owner.accountId);
    assert.equal(viewedDetail.body.data.statusHistory.at(-1)?.operatorName, '企业审核操作人');

    const snapshotViewed = await request(runtime.baseUrl, `/api/v1/enterprise/applications/${snapshotApplicationId}/actions/mark-viewed`, {
      method: 'POST',
      headers: { authorization: `Bearer ${owner.token}`, 'content-type': 'application/json' },
      body: JSON.stringify({ remark: '查看新投递' }),
    });
    assert.equal(snapshotViewed.status, 201, JSON.stringify(snapshotViewed.body));
    const snapshotDetail = await request<{ data: { resumeSnapshot: { jobExpectations: Array<{ title: string; standardJobCode?: string }> }; statusHistory: Array<{ operatorName?: string }> } }>(
      runtime.baseUrl,
      `/api/v1/enterprise/applications/${snapshotApplicationId}`,
      { headers: { authorization: `Bearer ${owner.token}` } },
    );
    assert.equal(snapshotDetail.status, 200, JSON.stringify(snapshotDetail.body));
    assert.equal(snapshotDetail.body.data.resumeSnapshot.jobExpectations[0]?.title, '快照正式期望');
    assert.equal(snapshotDetail.body.data.resumeSnapshot.jobExpectations[0]?.standardJobCode, 'OCC-CS-001');
    assert.equal(snapshotDetail.body.data.statusHistory.at(-1)?.operatorName, '企业审核操作人');

    await runtime.prisma.file.delete({ where: { id: `avatar-file-${candidateId}-${suffix}` } });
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
    assert.deepEqual(ownerList.body.data.items.map((item) => item.candidateId).sort(), [candidateId, snapshotCandidateId].sort());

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
    await runtime.prisma.applicationStatusHistory.deleteMany({ where: { applicationId: { in: [applicationId, ...(snapshotApplicationId ? [snapshotApplicationId] : [])] } } });
    await runtime.prisma.applicationLeadFollowRecord.deleteMany({ where: { lead: { applicationId: { in: [applicationId, ...(snapshotApplicationId ? [snapshotApplicationId] : [])] } } } });
    await runtime.prisma.applicationLead.deleteMany({ where: { applicationId: { in: [applicationId, ...(snapshotApplicationId ? [snapshotApplicationId] : [])] } } });
    await runtime.prisma.interviewStatusHistory.deleteMany({ where: { interview: { applicationId: { in: [applicationId, ...(snapshotApplicationId ? [snapshotApplicationId] : [])] } } } });
    await runtime.prisma.interview.deleteMany({ where: { applicationId: { in: [applicationId, ...(snapshotApplicationId ? [snapshotApplicationId] : [])] } } });
    await runtime.prisma.application.deleteMany({ where: { id: { in: [applicationId, ...(snapshotApplicationId ? [snapshotApplicationId] : [])] } } });
    await runtime.prisma.disabilityCertificationApplication.deleteMany({ where: { userId: snapshotCandidateId } });
    await runtime.prisma.miniappJobExpectation.deleteMany({ where: { userId: { in: [candidateId, snapshotCandidateId] } } });
    await runtime.prisma.candidateProfile.deleteMany({ where: { userId: { in: [candidateId, snapshotCandidateId] } } });
    await runtime.prisma.companyMemberProfile.deleteMany({ where: { companyId: companyId } });
    await runtime.prisma.job.deleteMany({ where: { id: { in: [jobId, snapshotJobId] } } });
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
