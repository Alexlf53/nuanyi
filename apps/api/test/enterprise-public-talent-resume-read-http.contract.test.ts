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

async function approveCompany(prisma: PrismaService, companyId: string) {
  await prisma.companyOnboardingAuditTask.create({ data: {
    id: `public-talent-onboarding-` + companyId, auditType: 'company_onboarding', companyId, adminMobile: '13800138000', companyName: '公开人才简历企业', companyShortName: null, unifiedSocialCreditCode: '913301001234567890', legalPersonName: '认证负责人', companyNature: '民营企业', companySize: '20-99人', industry: '互联网/软件/信息技术', registeredAddress: '杭州市西湖区', accessibilityTags: [], recruitmentContactName: '认证联系人', recruitmentContactMobile: '13800138000', companyBenefits: [], authStatus: 'approved', status: 'approved', submittedAt: new Date(), reviewedAt: new Date(), latestUpdatedAt: new Date(), uniqueKey: `public-talent-onboarding-` + companyId,
  } });
}

function createCandidateResume(userId: string): Prisma.InputJsonObject {
  return {
    resumeId: `resume-` + userId, userId, updatedAt: '2026-07-30T00:00:00.000Z',
    basicInfo: { name: '公开人才简历', mobile: '13812345678', highestEducation: '本科', workYears: '3-5年' },
    disabilityInfo: { disabilityType: '肢体残疾', disabilityLevel: '三级', disabilityAuthStatus: 'approved' },
    jobExpectations: [{ expectationId: 'expectation-1', title: '客服专员', cities: ['杭州市'], salaryExpectation: '8000-10000' }],
    experienceSummary: { skills: ['TypeScript'], educationExperiences: [{ school: '浙江大学', degree: '本科', major: '计算机科学' }], workExperiences: [{ company: '暖益科技', title: '客服专员' }] },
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

  try {
    const allowed = await createEnterpriseToken(runtime.prisma, runtime.baseUrl, companyId);
    const denied = await createEnterpriseToken(runtime.prisma, runtime.baseUrl, companyId, false);
    accounts.push(allowed.accountId, denied.accountId);
    await approveCompany(runtime.prisma, companyId);
    await runtime.prisma.candidateProfile.create({
      data: {
        userId: candidateId,
        resume: createCandidateResume(candidateId),
      },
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

    const resume = await request<{ data: Record<string, unknown> }>(runtime.baseUrl, resumePath, {
      headers: { authorization: `Bearer ${allowed.token}` },
    });
    assert.equal(resume.status, 200, JSON.stringify(resume.body));
    assert.deepEqual(resume.body.data, {
      candidateId,
      candidateName: '公开人才简历',
      city: '杭州市',
      highestEducation: '本科',
      workYears: '3-5年',
      expectedPosition: '客服专员',
      expectedCity: '杭州市',
      expectedSalary: '8000-10000',
      certificationStatus: 'approved',
      disabilityInfo: { disabilityType: '肢体残疾', disabilityLevel: '三级', disabilityAuthStatus: 'approved' },
      accessibilityTags: ['无障碍通道'],
      skills: ['TypeScript'],
      educationSummary: ['浙江大学 / 本科 / 计算机科学'],
      workSummary: ['暖益科技 / 客服专员'],
    });

    assert.equal((await request<unknown>(runtime.baseUrl, '/api/v1/enterprise/talent-search/candidates/missing/resume', { headers: { authorization: `Bearer ${allowed.token}` } })).status, 404);
    assert.equal((await request<unknown>(runtime.baseUrl, `/api/v1/enterprise/candidates/${candidateId}`, { headers: { authorization: `Bearer ${allowed.token}` } })).status, 404);
  } finally {
    await runtime.prisma.candidateProfile.deleteMany({ where: { userId: candidateId } });
    await runtime.prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId } });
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
