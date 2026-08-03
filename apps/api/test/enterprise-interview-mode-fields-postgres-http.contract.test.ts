import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';

type ResponseBody = {
  success: boolean;
  data?: {
    interview?: { interviewId?: string; interviewMethod?: string; interviewLink?: string; interviewLocation?: string; status?: string; statusHistory?: Array<{ toStatus: string; operatorName?: string }> };
    statusHistory?: Array<{ toStatus: string; operatorName?: string }>;
  };
  error?: { code?: string; message?: string };
};

async function request(baseUrl: string, path: string, init: RequestInit) {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as ResponseBody };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const suffix = randomUUID();
  const companyId = `interview-mode-company-${suffix}`;
  const password = createPasswordHash('InterviewMode2026');
  const phone = `1${String(Date.now()).slice(-10)}`;
  const now = new Date();
  await prisma.companyOnboardingAuditTask.create({ data: {
    id: `interview-mode-onboarding-${suffix}`, auditType: 'company_onboarding', companyId,
    adminMobile: '13800000000', companyName: '面试方式合同企业', unifiedSocialCreditCode: `91330100${suffix.replace(/-/g, '').slice(0, 10)}`,
    legalPersonName: '企业负责人', companyNature: '民营企业', industry: '互联网/软件/信息技术', registeredAddress: '杭州市西湖区',
    accessibilityTags: [], recruitmentContactName: '招聘联系人', recruitmentContactMobile: '13800000000',
    authStatus: 'approved', status: 'approved', submittedAt: now, reviewedAt: now, latestUpdatedAt: now,
    uniqueKey: `interview-mode-onboarding-${suffix}`,
  } });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise', accountKey: `interview-mode-account-${suffix}`, phone,
      passwordHash: password.passwordHash, passwordSalt: password.passwordSalt,
      status: 'active', companyId, displayName: '面试方式合同账号',
    },
  });
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: 'enterprise_admin', companyId: null } });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await request(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone, password: 'InterviewMode2026' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  const token = (login.body as ResponseBody & { token: string }).token;
  const candidateUserId = `interview-mode-user-${suffix}`;
  const candidatePassword = createPasswordHash('CandidateInterview2026');
  const candidatePhone = `139${String(Date.now()).slice(-8)}`;
  const candidateAccount = await prisma.authAccount.create({
    data: {
      surface: 'miniapp', accountKey: `interview-mode-candidate-${suffix}`, phone: candidatePhone,
      passwordHash: candidatePassword.passwordHash, passwordSalt: candidatePassword.passwordSalt,
      status: 'active', userId: candidateUserId, displayName: '合同候选人',
    },
  });
  const miniappAccountIds = [candidateAccount.id];
  const candidateLogin = await request(baseUrl, '/api/v1/miniapp/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ phone: candidatePhone, password: 'CandidateInterview2026' }),
  });
  assert.equal(candidateLogin.status, 201, JSON.stringify(candidateLogin.body));
  const candidateToken = (candidateLogin.body as ResponseBody & { token: string }).token;
  const job = await prisma.job.create({
    data: {
      id: `interview-mode-job-${suffix}`, jobGroupId: `interview-mode-group-${suffix}`, companyId,
      companyName: '面试方式合同企业', title: '面试方式合同职位', salaryMode: 'monthly', headcount: 1,
      experienceRequirement: '不限', educationRequirement: '不限', description: '合同职位',
      province: '浙江省', city: '杭州市', address: '合同路 1 号', latitude: 30, longitude: 120,
      status: 'published', latestUpdatedAt: new Date(),
    },
  });
  const application = await prisma.application.create({
    data: {
      id: `interview-mode-application-${suffix}`, userId: `interview-mode-user-${suffix}`, companyId,
      companyName: '面试方式合同企业', jobId: job.id, jobGroupId: job.jobGroupId, jobTitle: job.title,
      jobSnapshot: { jobId: job.id, title: job.title }, resumeSnapshotId: `interview-mode-resume-${suffix}`,
      resumeSnapshot: { resumeId: `interview-mode-resume-${suffix}`, userId: `interview-mode-user-${suffix}`, basicInfo: { name: '合同候选人' }, disabilityInfo: {}, jobExpectations: [], experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] }, accessibilityTags: [], attachments: [], completenessScore: 0, missingRequiredFields: [], updatedAt: new Date().toISOString() },
      status: 'viewed', statusSource: 'system', submittedAt: new Date(), viewedAt: new Date(),
    },
  });
  await prisma.applicationStatusHistory.create({ data: { id: `interview-mode-history-${suffix}`, applicationId: application.id, toStatus: 'viewed', sourceType: 'system', createdAt: new Date() } });
  const headers = { authorization: `Bearer ${token}`, 'content-type': 'application/json' };
  const path = `/api/v1/enterprise/applications/${application.id}/actions/invite-interview`;
  const applicationIds = [application.id];
  const createVariant = async (label: string) => {
    const id = `interview-mode-application-${label}-${suffix}`;
    await prisma.application.create({ data: {
      id, userId: `interview-mode-user-${label}-${suffix}`, companyId, companyName: '面试方式合同企业',
      jobId: job.id, jobGroupId: job.jobGroupId, jobTitle: job.title, jobSnapshot: { jobId: job.id, title: job.title },
      resumeSnapshotId: `interview-mode-resume-${label}-${suffix}`,
      resumeSnapshot: { resumeId: `interview-mode-resume-${label}-${suffix}`, userId: `interview-mode-user-${label}-${suffix}`, basicInfo: { name: '合同候选人' }, disabilityInfo: {}, jobExpectations: [], experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] }, accessibilityTags: [], attachments: [], completenessScore: 0, missingRequiredFields: [], updatedAt: new Date().toISOString() },
      status: 'viewed', statusSource: 'system', submittedAt: new Date(), viewedAt: new Date(),
    } });
    await prisma.applicationStatusHistory.create({ data: { id: `interview-mode-history-${label}-${suffix}`, applicationId: id, toStatus: 'viewed', sourceType: 'system', createdAt: new Date() } });
    applicationIds.push(id);
    return id;
  };

  try {
    const online = await request(baseUrl, path, { method: 'POST', headers, body: JSON.stringify({ interviewMethod: 'online', interviewLink: 'https://meeting.example.com/online' }) });
    assert.equal(online.status, 201, JSON.stringify(online.body));
    assert.equal(online.body.data?.interview?.interviewLink, 'https://meeting.example.com/online');
    assert.equal(online.body.data?.interview?.interviewLocation, undefined);
    const interviewId = online.body.data?.interview?.interviewId;
    assert.ok(interviewId);
    const removedPendingRoute = await request(baseUrl, `/api/v1/enterprise/interviews/${interviewId}/actions/mark-pending-interview`, { method: 'POST', headers, body: '{}' });
    assert.equal(removedPendingRoute.status, 404, JSON.stringify(removedPendingRoute.body));
    const accepted = await request(baseUrl, `/api/v1/miniapp/interviews/${interviewId}/actions/accept`, {
      method: 'POST', headers: { authorization: `Bearer ${candidateToken}`, 'content-type': 'application/json' }, body: '{}',
    });
    assert.equal(accepted.status, 201, JSON.stringify(accepted.body));
    assert.equal(accepted.body.data?.interview?.status, 'accepted');
    assert.equal(accepted.body.data?.interview?.statusHistory?.at(-1)?.operatorName, '合同候选人');
    const applicationDetail = await request(baseUrl, `/api/v1/miniapp/applications/${application.id}`, { headers: { authorization: `Bearer ${candidateToken}` } });
    assert.equal(applicationDetail.status, 200, JSON.stringify(applicationDetail.body));
    assert.deepEqual(applicationDetail.body.data?.statusHistory?.map((history) => history.toStatus), ['viewed', 'interview_invited', 'pending_confirmation', 'accepted']);
    assert.equal(applicationDetail.body.data?.statusHistory?.at(-1)?.operatorName, '合同候选人');
    const passed = await request(baseUrl, `/api/v1/enterprise/interviews/${interviewId}/actions/mark-passed`, { method: 'POST', headers, body: '{}' });
    assert.equal(passed.status, 201, JSON.stringify(passed.body));
    const invalidReinvite = await request(baseUrl, `/api/v1/enterprise/interviews/${interviewId}/actions/reinvite`, { method: 'POST', headers, body: JSON.stringify({ contactMethod: 'online', interviewLocation: '不合法现场地址' }) });
    assert.equal(invalidReinvite.status, 400, JSON.stringify(invalidReinvite.body));
    const invalidId = await createVariant('invalid');
    const missingLink = await request(baseUrl, `/api/v1/enterprise/applications/${invalidId}/actions/invite-interview`, { method: 'POST', headers, body: JSON.stringify({ interviewMethod: 'online' }) });
    assert.equal(missingLink.status, 400, JSON.stringify(missingLink.body));
    const emptyLocation = await request(baseUrl, `/api/v1/enterprise/applications/${invalidId}/actions/invite-interview`, { method: 'POST', headers, body: JSON.stringify({ interviewMethod: 'onsite', interviewLocation: '' }) });
    assert.equal(emptyLocation.status, 400, JSON.stringify(emptyLocation.body));
    const unknownMethod = await request(baseUrl, `/api/v1/enterprise/applications/${invalidId}/actions/invite-interview`, { method: 'POST', headers, body: JSON.stringify({ interviewMethod: 'hybrid' }) });
    assert.equal(unknownMethod.status, 400, JSON.stringify(unknownMethod.body));
    const onsiteId = await createVariant('onsite');
    const onsitePath = `/api/v1/enterprise/applications/${onsiteId}/actions/invite-interview`;
    const onsite = await request(baseUrl, onsitePath, { method: 'POST', headers, body: JSON.stringify({ interviewMethod: 'onsite', interviewLocation: '杭州市西湖区合同路 1 号' }) });
    assert.equal(onsite.status, 201, JSON.stringify(onsite.body));
    assert.equal(onsite.body.data?.interview?.interviewLocation, '杭州市西湖区合同路 1 号');
    const phoneId = await createVariant('phone');
    const phonePath = `/api/v1/enterprise/applications/${phoneId}/actions/invite-interview`;
    const phone = await request(baseUrl, phonePath, { method: 'POST', headers, body: JSON.stringify({ interviewMethod: 'phone' }) });
    assert.equal(phone.status, 201, JSON.stringify(phone.body));
    assert.equal(phone.body.data?.interview?.interviewLink, undefined);
    assert.equal(phone.body.data?.interview?.interviewLocation, undefined);
    const invalid = await request(baseUrl, `/api/v1/enterprise/applications/${phoneId}/actions/invite-interview`, { method: 'POST', headers, body: JSON.stringify({ interviewMethod: 'phone', interviewLink: 'https://invalid.example.com' }) });
    assert.equal(invalid.status, 400, JSON.stringify(invalid.body));
    const rejectedId = await createVariant('rejected');
    const rejectedInvite = await request(baseUrl, `/api/v1/enterprise/applications/${rejectedId}/actions/invite-interview`, { method: 'POST', headers, body: JSON.stringify({ interviewMethod: 'phone' }) });
    assert.equal(rejectedInvite.status, 201, JSON.stringify(rejectedInvite.body));
    const rejectedInterviewId = rejectedInvite.body.data?.interview?.interviewId;
    assert.ok(rejectedInterviewId);
    const rejectedUserId = `interview-mode-user-rejected-${suffix}`;
    const rejectedPassword = createPasswordHash('RejectedInterview2026');
    const rejectedPhone = `138${String(Date.now() + 1).slice(-8)}`;
    const rejectedAccount = await prisma.authAccount.create({ data: {
      surface: 'miniapp', accountKey: `interview-mode-rejected-${suffix}`, phone: rejectedPhone,
      passwordHash: rejectedPassword.passwordHash, passwordSalt: rejectedPassword.passwordSalt,
      status: 'active', userId: rejectedUserId, displayName: '拒绝候选人',
    } });
    miniappAccountIds.push(rejectedAccount.id);
    const rejectedLogin = await request(baseUrl, '/api/v1/miniapp/auth/login/password', {
      method: 'POST', headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ phone: rejectedPhone, password: 'RejectedInterview2026' }),
    });
    assert.equal(rejectedLogin.status, 201, JSON.stringify(rejectedLogin.body));
    const rejected = await request(baseUrl, `/api/v1/miniapp/interviews/${rejectedInterviewId}/actions/reject`, {
      method: 'POST', headers: { authorization: `Bearer ${(rejectedLogin.body as ResponseBody & { token: string }).token}`, 'content-type': 'application/json' }, body: '{}',
    });
    assert.equal(rejected.status, 201, JSON.stringify(rejected.body));
    assert.equal(rejected.body.data?.interview?.status, 'rejected');
    assert.equal(rejected.body.data?.interview?.statusHistory?.at(-1)?.operatorName, '合同候选人');
    const rejectedCancel = await request(baseUrl, `/api/v1/enterprise/interviews/${rejectedInterviewId}/actions/cancel`, { method: 'POST', headers, body: '{}' });
    assert.equal(rejectedCancel.status, 400, JSON.stringify(rejectedCancel.body));
    const rejectedReinvite = await request(baseUrl, `/api/v1/enterprise/interviews/${rejectedInterviewId}/actions/reinvite`, { method: 'POST', headers, body: JSON.stringify({ contactMethod: 'phone' }) });
    assert.equal(rejectedReinvite.status, 201, JSON.stringify(rejectedReinvite.body));
    assert.equal(rejectedReinvite.body.data?.interview?.status, 'pending_confirmation');
  } finally {
    await prisma.interviewStatusHistory.deleteMany({ where: { interview: { applicationId: { in: applicationIds } } } });
    await prisma.interview.deleteMany({ where: { applicationId: { in: applicationIds } } });
    await prisma.applicationStatusHistory.deleteMany({ where: { applicationId: { in: applicationIds } } });
    await prisma.application.deleteMany({ where: { id: { in: applicationIds } } });
    await prisma.job.delete({ where: { id: job.id } });
    await prisma.rbacAccountRole.deleteMany({ where: { accountId: account.id } });
    await prisma.authSession.deleteMany({ where: { accountId: account.id } });
    await prisma.authAccount.delete({ where: { id: account.id } });
    await prisma.authSession.deleteMany({ where: { accountId: { in: miniappAccountIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: miniappAccountIds } } });
    await prisma.companyOnboardingAuditTask.delete({ where: { id: `interview-mode-onboarding-${suffix}` } });
    await app.close();
  }
}

void main().then(() => console.log('enterprise interview mode fields postgres http contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
