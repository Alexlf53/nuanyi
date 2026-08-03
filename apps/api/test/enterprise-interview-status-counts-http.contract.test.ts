import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import { AppModule } from '../src/app.module';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

type ListBody = {
  success: boolean;
  data: {
    items: Array<{ interviewId: string; status: InterviewStatus; statusHistory?: Array<{ operatorName?: string; operatorId?: string }> }>;
    pagination: { page: number; pageSize: number; totalItems: number; totalPages: number };
    statusCounts: {
      all: number; pending_confirmation: number; pending_interview: number; passed: number; not_passed: number; exception: number;
    };
  };
};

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

async function enterpriseToken(prisma: PrismaService, baseUrl: string, companyId: string, withRole: boolean) {
  const password = createPasswordHash('123456');
  const account = await prisma.authAccount.create({
    data: {
      surface: 'enterprise', accountKey: `interview-count-${randomUUID()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active', companyId,
      displayName: withRole ? '面试操作员' : undefined,
      certifiedCompanyName: withRole ? '面试统计企业' : undefined,
    },
  });
  if (withRole) {
    const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'enterprise', code: 'enterprise_admin' } });
    await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  }
  const login = await request<{ token: string }>(baseUrl, '/api/v1/enterprise/auth/login/password', {
    method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ phone: account.phone, password: '123456' }),
  });
  assert.equal(login.status, 201, JSON.stringify(login.body));
  return { accountId: account.id, token: login.body.token };
}

async function seed(prisma: PrismaService, companyId: string, suffix: string, statuses: InterviewStatus[]) {
  const job = await prisma.job.create({ data: {
    id: `interview-count-job-${suffix}`, jobGroupId: `interview-count-group-${suffix}`, companyId, companyName: '面试统计企业',
    title: '客服专员统计', salaryMode: 'monthly', headcount: 1, experienceRequirement: '不限', educationRequirement: '不限',
    description: '面试统计合同夹具', province: '浙江省', city: '杭州市', address: '测试路 1 号', latitude: 30, longitude: 120,
    status: 'published', latestUpdatedAt: new Date(),
  } });
  const interviewIds: string[] = [];
  for (const [index, status] of statuses.entries()) {
    const interviewTime = new Date(`2026-07-${String(index + 1).padStart(2, '0')}T10:00:00.000Z`);
    const interviewMethod = [InterviewStatus.PendingConfirmation, InterviewStatus.Passed, InterviewStatus.Rejected, InterviewStatus.Expired].includes(status)
      ? 'online'
      : status === InterviewStatus.Cancelled
        ? 'phone'
        : 'onsite';
    const application = await prisma.application.create({ data: {
      id: `interview-count-app-${suffix}-${index}`, userId: `interview-count-user-${suffix}-${index}`, companyId,
      companyName: '面试统计企业', jobId: job.id, jobGroupId: job.jobGroupId, jobTitle: job.title,
      resumeSnapshotId: `interview-count-resume-${suffix}-${index}`,
      resumeSnapshot: { resumeId: `interview-count-resume-${suffix}-${index}`, userId: `interview-count-user-${suffix}-${index}`, basicInfo: { name: '统计候选人' }, disabilityInfo: {}, jobExpectations: [], experienceSummary: { educationExperiences: [], workExperiences: [], skills: [] }, accessibilityTags: [], attachments: [], completenessScore: 0, missingRequiredFields: [], updatedAt: new Date().toISOString() },
      jobSnapshot: { jobId: job.id, title: job.title, address: '测试路 1 号' },
      status: 'submitted', statusSource: 'system', submittedAt: new Date(),
    } });
    const interview = await prisma.interview.create({
      data: {
        id: `interview-count-${suffix}-${index}`,
        applicationId: application.id,
        roundIndex: 1,
        status,
        interviewTime,
        interviewMethod,
        remark: `客服面试-${status}`,
      },
    });
    interviewIds.push(interview.id);
  }
  return { jobId: job.id, interviewIds };
}

async function main() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const suffix = randomUUID();
  const companyA = `interview-count-a-${suffix}`;
  const companyB = `interview-count-b-${suffix}`;
  const runtime = await boot();
  const accountIds: string[] = [];
  try {
    await Promise.all([companyA, companyB].map((companyId) => runtime.prisma.companyOnboardingAuditTask.create({
      data: {
        id: `interview-count-onboarding-${companyId}`,
        auditType: 'company_onboarding', companyId, adminMobile: '13800000000', companyName: '面试统计企业',
        unifiedSocialCreditCode: `USCC-${companyId}`, legalPersonName: '测试法人', companyNature: '有限责任公司',
        industry: '互联网', registeredAddress: '测试地址', accessibilityTags: [], recruitmentContactName: '招聘联系人',
        recruitmentContactMobile: '13900000000', authStatus: 'approved', status: 'approved', submittedAt: new Date(),
        latestUpdatedAt: new Date(), uniqueKey: `interview-count-onboarding-key-${companyId}`,
      },
    })));
    const adminA = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyA, true);
    const adminB = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyB, true);
    const denied = await enterpriseToken(runtime.prisma, runtime.baseUrl, companyA, false);
    accountIds.push(adminA.accountId, adminB.accountId, denied.accountId);
    const seededA = await seed(runtime.prisma, companyA, `${suffix}-a`, [InterviewStatus.PendingConfirmation, InterviewStatus.PendingInterview, InterviewStatus.Passed, InterviewStatus.NotPassed, InterviewStatus.Rejected, InterviewStatus.Cancelled, InterviewStatus.Expired]);
    await runtime.prisma.interviewStatusHistory.create({
      data: {
        id: `interview-count-history-${suffix}`,
        interviewId: seededA.interviewIds[0],
        toStatus: InterviewStatus.PendingConfirmation,
        sourceType: 'enterprise',
        operatorId: adminA.accountId,
        remark: '企业操作员更新',
      },
    });
    await seed(runtime.prisma, companyB, `${suffix}-b`, [InterviewStatus.PendingInterview]);
    const headersA = { authorization: `Bearer ${adminA.token}` };
    const detail = await request<{ success: boolean; data: { statusHistory: Array<{ operatorName?: string; operatorId?: string }> } }>(runtime.baseUrl, `/api/v1/enterprise/interviews/${seededA.interviewIds[0]}`, { headers: headersA });
    assert.equal(detail.status, 200, JSON.stringify(detail.body));
    assert.deepEqual(detail.body.data.statusHistory[0], {
      historyId: `interview-count-history-${suffix}`,
      toStatus: InterviewStatus.PendingConfirmation,
      sourceType: 'enterprise',
      operatorName: '面试操作员',
      remark: '企业操作员更新',
      createdAt: detail.body.data.statusHistory[0]?.createdAt,
    });
    assert.equal('operatorId' in detail.body.data.statusHistory[0], false);
    assert.equal((await request<ListBody>(runtime.baseUrl, '/api/v1/enterprise/interviews?page=1&pageSize=1')).status, 401);
    assert.equal((await request<ListBody>(runtime.baseUrl, '/api/v1/enterprise/interviews?page=1&pageSize=1', { headers: { authorization: `Bearer ${denied.token}` } })).status, 403);
    const first = await request<ListBody>(runtime.baseUrl, '/api/v1/enterprise/interviews?keyword=%E5%AE%A2%E6%9C%8D&page=1&pageSize=1', { headers: headersA });
    assert.equal(first.status, 200, JSON.stringify(first.body));
    assert.equal(first.body.data.pagination.page, 1);
    assert.equal(first.body.data.pagination.pageSize, 1);
    assert.equal(first.body.data.pagination.totalItems, 7);
    assert.equal(first.body.data.pagination.totalPages, 7);
    assert.deepEqual(first.body.data.statusCounts, { all: 7, pending_confirmation: 1, pending_interview: 1, passed: 1, not_passed: 1, exception: 3 });
    const second = await request<ListBody>(runtime.baseUrl, '/api/v1/enterprise/interviews?keyword=%E5%AE%A2%E6%9C%8D&page=2&pageSize=1', { headers: headersA });
    assert.equal(second.status, 200);
    assert.deepEqual(second.body.data.statusCounts, first.body.data.statusCounts);
    const tab = await request<ListBody>(runtime.baseUrl, `/api/v1/enterprise/interviews?status=${InterviewStatus.Passed}&page=1&pageSize=20`, { headers: headersA });
    assert.equal(tab.status, 200);
    assert.equal(tab.body.data.pagination.totalItems, 1);
    assert.deepEqual(tab.body.data.statusCounts, first.body.data.statusCounts);
    const exceptionTab = await request<ListBody>(runtime.baseUrl, '/api/v1/enterprise/interviews?statusGroup=exception&page=1&pageSize=2', { headers: headersA });
    assert.equal(exceptionTab.status, 200, JSON.stringify(exceptionTab.body));
    assert.equal(exceptionTab.body.data.pagination.totalItems, 3);
    assert.equal(exceptionTab.body.data.pagination.totalPages, 2);
    assert.equal(exceptionTab.body.data.items.every((item) => [InterviewStatus.Rejected, InterviewStatus.Cancelled, InterviewStatus.Expired].includes(item.status)), true);
    assert.deepEqual(exceptionTab.body.data.statusCounts, first.body.data.statusCounts);
    const exceptionSecondPage = await request<ListBody>(runtime.baseUrl, '/api/v1/enterprise/interviews?statusGroup=exception&page=2&pageSize=2', { headers: headersA });
    assert.equal(exceptionSecondPage.status, 200, JSON.stringify(exceptionSecondPage.body));
    assert.equal(exceptionSecondPage.body.data.items.length, 1);
    assert.equal([InterviewStatus.Rejected, InterviewStatus.Cancelled, InterviewStatus.Expired].includes(exceptionSecondPage.body.data.items[0]?.status), true);
    assert.deepEqual(exceptionSecondPage.body.data.statusCounts, first.body.data.statusCounts);
    const filteredException = await request<ListBody>(runtime.baseUrl, '/api/v1/enterprise/interviews?statusGroup=exception&keyword=%E5%AE%A2%E6%9C%8D&method=online&startDate=2026-07-01&endDate=2026-07-05&page=1&pageSize=20', { headers: headersA });
    assert.equal(filteredException.status, 200, JSON.stringify(filteredException.body));
    assert.deepEqual(filteredException.body.data.items.map((item) => item.status), [InterviewStatus.Rejected]);
    assert.deepEqual(filteredException.body.data.statusCounts, {
      all: 3,
      pending_confirmation: 1,
      pending_interview: 0,
      passed: 1,
      not_passed: 0,
      exception: 1,
    });
    assert.equal((await request<ListBody>(runtime.baseUrl, '/api/v1/enterprise/interviews?status=passed&statusGroup=exception&page=1&pageSize=20', { headers: headersA })).status, 400);
    const isolated = await request<ListBody>(runtime.baseUrl, '/api/v1/enterprise/interviews?page=1&pageSize=20', { headers: { authorization: `Bearer ${adminB.token}` } });
    assert.equal(isolated.status, 200);
    assert.equal(isolated.body.data.pagination.totalItems, 1);
    assert.deepEqual(isolated.body.data.statusCounts, { all: 1, pending_confirmation: 0, pending_interview: 1, passed: 0, not_passed: 0, exception: 0 });
  } finally {
    await runtime.prisma.interviewStatusHistory.deleteMany({ where: { id: { contains: suffix } } });
    await runtime.prisma.interview.deleteMany({ where: { id: { contains: suffix } } });
    await runtime.prisma.application.deleteMany({ where: { id: { contains: suffix } } });
    await runtime.prisma.job.deleteMany({ where: { id: { contains: suffix } } });
    await runtime.prisma.companyOnboardingAuditTask.deleteMany({ where: { companyId: { in: [companyA, companyB] } } });
    await runtime.prisma.authSession.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: accountIds } } });
    await runtime.prisma.authAccount.deleteMany({ where: { id: { in: accountIds } } });
    await runtime.app.close();
  }
}

void main().then(() => console.log('enterprise interview status counts HTTP contract passed')).catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
