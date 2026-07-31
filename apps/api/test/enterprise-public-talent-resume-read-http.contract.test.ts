import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';

import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import type { Prisma } from '@prisma/client';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

async function request<T>(baseUrl: string, path: string, init?: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

async function boot() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  return { app, baseUrl: await app.getUrl(), prisma: app.get(PrismaService) };
}

async function createEnterpriseToken(prisma: PrismaService, baseUrl: string, companyId: string, withRole = true) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise',
      accountKey: `public-talent-resume-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      companyId,
    },
  });
  if (withRole) {
    const role = await prisma.rbacRole.findFirstOrThrow({
      where: { surface: 'enterprise', code: 'enterprise_admin' },
    });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  }
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

async function createMiniappToken(prisma: PrismaService, baseUrl: string, userId: string) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'miniapp',
      accountKey: `public-talent-resume-miniapp-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
      userId,
    },
  });
  const login = await request<{ token: string }>(baseUrl, '/api/v1/miniapp/auth/login/password', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token, phone: account.phone };
}

async function approveCompany(prisma: PrismaService, companyId: string) {
  await prisma.companyOnboardingAuditTask.create({ data: {
    id: `public-talent-onboarding-` + companyId, auditType: 'company_onboarding', companyId, adminMobile: '13800138000', companyName: '公开人才简历企业', companyShortName: null, unifiedSocialCreditCode: '913301001234567890', legalPersonName: '认证负责人', companyNature: '民营企业', companySize: '20-99人', industry: '互联网/软件/信息技术', registeredAddress: '杭州市西湖区', accessibilityTags: [], recruitmentContactName: '认证联系人', recruitmentContactMobile: '13800138000', companyBenefits: [], authStatus: 'approved', status: 'approved', submittedAt: new Date(), reviewedAt: new Date(), latestUpdatedAt: new Date(), uniqueKey: `public-talent-onboarding-` + companyId,
  } });
}

function createCandidateResume(userId: string): Prisma.InputJsonObject {
  return {
    resumeId: `resume-` + userId, userId, updatedAt: '2026-07-30T00:00:00.000Z',
    basicInfo: { name: '公开人才简历', mobile: '13812345678', wechat: 'resume-wechat-001', gender: '男', birthMonth: '1990-01', highestEducation: '本科', workYears: '3-5年' },
    disabilityInfo: { disabilityType: '肢体残疾', disabilityLevel: '三级', disabilityAuthStatus: 'platform_pending' },
    jobExpectations: [],
    experienceSummary: { skills: ['TypeScript'], educationExperiences: [{ school: '浙江大学', degree: '本科', major: '计算机科学', startMonth: '2018-09', endMonth: '2022-06' }], workExperiences: [{ company: '暖益科技', title: '客服专员', startMonth: '2022-07', endMonth: null, description: '负责客户服务', performance: '提升服务响应效率', isCurrent: true }, { company: '暖益科技', title: '客服专员', startMonth: '2020-07', endMonth: '2022-06', description: '负责客户服务', performance: '提升服务响应效率', isCurrent: false }, { company: '暖益科技', title: '客服专员', startMonth: '2019-07', description: '负责客户服务', performance: '提升服务响应效率', isCurrent: false }] },
    accessibilityTags: ['无障碍通道'], attachments: [{ attachmentId: 'sensitive-attachment', fileName: 'resume.pdf', fileType: 'application/pdf', fileSize: 1, uploadedAt: '2026-07-30T00:00:00.000Z', downloadUrl: 'https://private.example/resume.pdf' }], completenessScore: 100, missingRequiredFields: [],
  };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const suffix = randomUUID();
  const candidateId = `public-talent-resume-${suffix}`;
  const runtime = await boot();
  const accounts: string[] = [];
  const companyId = 'public-talent-company-' + suffix;
  const otherCompanyId = 'public-talent-other-company-' + suffix;
  const jobId = `public-talent-contact-job-${suffix}`;

  try {
    const allowed = await createEnterpriseToken(runtime.prisma, runtime.baseUrl, companyId);
    const denied = await createEnterpriseToken(runtime.prisma, runtime.baseUrl, companyId, false);
    const miniapp = await createMiniappToken(runtime.prisma, runtime.baseUrl, candidateId);
    accounts.push(allowed.accountId, denied.accountId, miniapp.accountId);
    await approveCompany(runtime.prisma, companyId);
    await approveCompany(runtime.prisma, otherCompanyId);
    const otherAdmin = await createEnterpriseToken(runtime.prisma, runtime.baseUrl, otherCompanyId);
    accounts.push(otherAdmin.accountId);
    await runtime.prisma.companyMemberProfile.create({ data: { companyId, tierCode: 'super', tierUpdatedAt: new Date() } });
    await runtime.prisma.candidateProfile.create({
      data: {
        userId: candidateId,
        resume: createCandidateResume(candidateId),
      },
    });
    await runtime.prisma.disabilityCertificationApplication.create({
      data: {
        id: `public-talent-certification-${candidateId}`,
        auditTaskId: `public-talent-certification-task-${candidateId}`,
        auditType: 'disability_certificate',
        userId: candidateId,
        applicantName: '公开人才简历',
        applicantMobile: '13812345678',
        applicantRealName: '公开人才简历',
        disabilityType: '肢体残疾',
        disabilityLevel: '三级',
        certificateNumber: '330106199001011234',
        certificateNumberMasked: '330106********1234',
        status: 'approved',
        submittedAt: new Date(),
        latestUpdatedAt: new Date(),
      },
    });
    const province = await runtime.prisma.administrativeDivision.findFirstOrThrow({ where: { level: 1, isActive: true }, orderBy: { code: 'asc' } });
    const city = await runtime.prisma.administrativeDivision.findFirstOrThrow({ where: { level: 2, parentCode: province.code, isActive: true }, orderBy: { code: 'asc' } });
    const expectationHeaders = { authorization: `Bearer ${miniapp.token}`, 'content-type': 'application/json' };
    const javaExpectation = await request<{ data: { items: Array<{ expectationId: string; jobCatalogLeafName: string }> } }>(runtime.baseUrl, '/api/v1/miniapp/job-expectations', {
      method: 'POST',
      headers: expectationHeaders,
      body: JSON.stringify({ jobCatalogLeafId: 'JC-001-001-001', provinceCode: province.code, provinceName: province.name, cityCode: city.code, cityName: city.name, salaryMin: 12000, salaryMax: 18000, industries: ['互联网/软件/信息技术'] }),
    });
    assert.equal(javaExpectation.status, 201, JSON.stringify(javaExpectation.body));
    const javaExpectationId = javaExpectation.body.data.items[0]!.expectationId;
    const electronicExpectation = await request<{ data: { items: Array<{ expectationId: string; jobCatalogLeafName: string }> } }>(runtime.baseUrl, '/api/v1/miniapp/job-expectations', {
      method: 'POST',
      headers: expectationHeaders,
      body: JSON.stringify({ jobCatalogLeafId: 'JC-002-001-001', provinceCode: province.code, provinceName: province.name, cityCode: city.code, cityName: city.name, salaryMin: 9000, salaryMax: 14000, industries: ['电子/电气/通信'] }),
    });
    assert.equal(electronicExpectation.status, 201, JSON.stringify(electronicExpectation.body));
    const electronicExpectationId = electronicExpectation.body.data.items.find((item) => item.jobCatalogLeafName === '电子工程师')!.expectationId;
    await runtime.prisma.job.create({ data: {
      id: jobId, jobGroupId: `public-talent-contact-group-${suffix}`, companyId, companyName: '公开人才简历企业', title: 'Java开发', standardJobCode: 'JC-001-001-001', standardJobName: 'Java',
      salaryMode: 'monthly', salaryMin: 10000, salaryMax: 20000, headcount: 1, experienceRequirement: '不限', educationRequirement: '本科', description: '职位描述', province: province.name, city: city.name, address: '杭州市西湖区', latitude: 30, longitude: 120, status: 'published', publishedAt: new Date(), latestUpdatedAt: new Date(),
    } });
    await runtime.prisma.file.create({
      data: {
        id: `miniapp-profile-avatar-${candidateId}`,
        fileName: 'avatar.png', mimeType: 'image/png', fileSize: 4,
        publicUrl: `/materials/dev/${candidateId}/avatar.png`, ownerType: 'user', ownerId: candidateId, purpose: 'profile_avatar',
      },
    });
    await runtime.prisma.materialContent.create({
      data: { fileId: `miniapp-profile-avatar-${candidateId}`, bytes: Buffer.from([137, 80, 78, 71]), mimeType: 'image/png' },
    });

    const search = await request<{ data: { items: Array<{ candidateId: string }> } }>(
      runtime.baseUrl,
      '/api/v1/enterprise/talent-search/keyword?skills=TypeScript&page=1&pageSize=10',
      { headers: { authorization: `Bearer ${allowed.token}` } },
    );
    assert.equal(search.status, 200, JSON.stringify(search.body));
    assert.deepEqual(search.body.data.items.map((item) => item.candidateId), [candidateId]);

    const resumePath = `/api/v1/enterprise/talent-search/candidates/${candidateId}/resume`;
    assert.equal((await request<unknown>(runtime.baseUrl, resumePath)).status, 401);
    assert.equal((await request<unknown>(runtime.baseUrl, resumePath, { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);

    const resume = await request<{ data: Record<string, unknown> & { avatarUrl: string } }>(runtime.baseUrl, resumePath, {
      headers: { authorization: `Bearer ${allowed.token}` },
    });
    assert.equal(resume.status, 200, JSON.stringify(resume.body));
    assert.deepEqual(resume.body.data, {
      candidateId,
      candidateName: '公开人才简历',
      resumeMobile: '138********',
      wechat: 'res' + '*'.repeat('resume-wechat-001'.length - 3),
      gender: '男',
      birthMonth: '1990-01',
      avatarUrl: `/api/v1/materials/miniapp-profile-avatar-${candidateId}/enterprise`,
      jobExpectations: [
        { expectationId: javaExpectationId, title: 'Java', standardJobCode: 'JC-001-001-001', standardJobName: 'Java', cities: [city.name], salaryMin: 12000, salaryMax: 18000, industries: ['互联网/软件/信息技术'] },
        { expectationId: electronicExpectationId, title: '电子工程师', standardJobCode: 'JC-002-001-001', standardJobName: '电子工程师', cities: [city.name], salaryMin: 9000, salaryMax: 14000, industries: ['电子/电气/通信'] },
      ],
      highestEducation: '本科',
      workYears: '3-5年',
      certificationStatus: { value: 'approved', label: '审核通过', tone: 'success', isTerminal: true, description: '残疾证认证已通过。' },
      disabilityInfo: { disabilityType: '肢体残疾', disabilityLevel: '三级' },
      accessibilityTags: ['无障碍通道'],
      skills: ['TypeScript'],
      educationExperiences: [{ school: '浙江大学', degree: '本科', major: '计算机科学', startMonth: '2018-09', endMonth: '2022-06' }],
      workExperiences: [{ company: '暖益科技', title: '客服专员', startMonth: '2022-07', endMonth: '至今', description: '负责客户服务', performance: '提升服务响应效率', isCurrent: true }, { company: '暖益科技', title: '客服专员', startMonth: '2020-07', endMonth: '2022-06', description: '负责客户服务', performance: '提升服务响应效率', isCurrent: false }, { company: '暖益科技', title: '客服专员', startMonth: '2019-07', description: '负责客户服务', performance: '提升服务响应效率', isCurrent: false }],
    });
    const enterpriseAvatar = await fetch(`${runtime.baseUrl}${resume.body.data.avatarUrl}`, {
      headers: { authorization: `Bearer ${allowed.token}` },
    });
    assert.equal(enterpriseAvatar.status, 200);
    assert.deepEqual(Buffer.from(await enterpriseAvatar.arrayBuffer()), Buffer.from([137, 80, 78, 71]));
    const unmatchedEnterpriseAvatar = await fetch(`${runtime.baseUrl}${resume.body.data.avatarUrl}`, {
      headers: { authorization: `Bearer ${otherAdmin.token}` },
    });
    assert.equal(unmatchedEnterpriseAvatar.status, 200);
    assert.deepEqual(Buffer.from(await unmatchedEnterpriseAvatar.arrayBuffer()), Buffer.from([137, 80, 78, 71]));
    const candidateAvatar = await fetch(`${runtime.baseUrl}${resume.body.data.avatarUrl.replace('/enterprise', '/miniapp')}`, {
      headers: { authorization: `Bearer ${miniapp.token}` },
    });
    assert.equal(candidateAvatar.status, 200);
    assert.deepEqual(Buffer.from(await candidateAvatar.arrayBuffer()), Buffer.from([137, 80, 78, 71]));

    const mobileContact = await request<{ data: { candidateId: string; field: string; value: string } }>(runtime.baseUrl, `${resumePath}/contact?field=mobile`, { headers: { authorization: `Bearer ${allowed.token}` } });
    assert.equal(mobileContact.status, 200, JSON.stringify(mobileContact.body));
    assert.deepEqual(mobileContact.body.data, { candidateId, field: 'mobile', value: '13812345678' });
    const wechatContact = await request<{ data: { candidateId: string; field: string; value: string } }>(runtime.baseUrl, `${resumePath}/contact?field=wechat`, { headers: { authorization: `Bearer ${allowed.token}` } });
    assert.equal(wechatContact.status, 200, JSON.stringify(wechatContact.body));
    assert.deepEqual(wechatContact.body.data, { candidateId, field: 'wechat', value: 'resume-wechat-001' });
    const invalidContact = await request<unknown>(runtime.baseUrl, `${resumePath}/contact?field=name`, { headers: { authorization: `Bearer ${allowed.token}` } });
    assert.equal(invalidContact.status, 400);
    await runtime.prisma.companyMemberProfile.update({ where: { companyId }, data: { tierCode: 'normal' } });
    const ordinaryContact = await request<unknown>(runtime.baseUrl, `${resumePath}/contact?field=mobile`, { headers: { authorization: `Bearer ${allowed.token}` } });
    assert.equal(ordinaryContact.status, 403);
    await runtime.prisma.companyMemberProfile.update({ where: { companyId }, data: { tierCode: 'diamond' } });
    const diamondContact = await request<unknown>(runtime.baseUrl, `${resumePath}/contact?field=mobile`, { headers: { authorization: `Bearer ${allowed.token}` } });
    assert.equal(diamondContact.status, 403);
    await runtime.prisma.companyMemberProfile.update({ where: { companyId }, data: { tierCode: 'super' } });
    const crossCompanyContact = await request<unknown>(runtime.baseUrl, `${resumePath}/contact?field=mobile`, { headers: { authorization: `Bearer ${otherAdmin.token}` } });
    assert.equal(crossCompanyContact.status, 403);

    assert.equal((await request<unknown>(runtime.baseUrl, '/api/v1/enterprise/talent-search/candidates/missing/resume', { headers: { authorization: `Bearer ${allowed.token}` } })).status, 404);
    assert.equal((await request<unknown>(runtime.baseUrl, `/api/v1/enterprise/candidates/${candidateId}`, { headers: { authorization: `Bearer ${allowed.token}` } })).status, 404);
  } finally {
    await runtime.prisma.materialContent.deleteMany({ where: { fileId: `miniapp-profile-avatar-${candidateId}` } });
    await runtime.prisma.file.deleteMany({ where: { id: `miniapp-profile-avatar-${candidateId}` } });
    await runtime.prisma.candidateProfile.deleteMany({ where: { userId: candidateId } });
    await runtime.prisma.miniappJobExpectation.deleteMany({ where: { userId: candidateId } });
    await runtime.prisma.disabilityCertificationApplication.deleteMany({ where: { userId: candidateId } });
    await runtime.prisma.job.deleteMany({ where: { id: jobId } });
    await runtime.prisma.companyMemberProfile.deleteMany({ where: { companyId: { in: [companyId, otherCompanyId] } } });
    await runtime.prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: [companyId, otherCompanyId] } } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accounts } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accounts } } });
    await runtime.app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

void main().then(() => console.log('enterprise public talent resume read HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
