import assert from 'node:assert/strict';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';

type ApiResponse<T> = { success: boolean; data: T };
type HttpResponse<T> = { status: number; body: T };
type LeadSubmission = { leadId: string; leadType: 'enterprise' | 'jobseeker' };
type LeadList = {
  items: Array<{
    leadId: string;
    identity: 'enterprise' | 'jobseeker';
    status: string;
    phone: string;
  }>;
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
    hasMore: boolean;
  };
  statusCounts: Record<
    'pending_assignment' | 'pending_follow' | 'following' | 'completed',
    number
  >;
};
type LeadDetail = {
  leadId: string;
  status: string;
  completionReason?: string;
  followRecords: Array<{ operatorId: string }>;
};

async function clearMarketingContactLeadTables(prisma: PrismaService) {
  await prisma.marketingContactLeadFollowRecord.deleteMany();
  await prisma.marketingContactLead.deleteMany();
}

export async function runMarketingContactLeadHttpContract() {
  assert.ok(
    process.env.DATABASE_URL,
    'DATABASE_URL is required for marketing contact lead http contract',
  );

  let app = await createApp();
  let prisma = app.get(PrismaService);
  await clearMarketingContactLeadTables(prisma);
  await app.listen(0, '127.0.0.1');
  let baseUrl = await app.getUrl();
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';

  const admin = await createAdminSession(prisma, baseUrl, 'platform_admin');
  const denied = await createAdminSession(prisma, baseUrl, 'auditor');
  const contactPhones = createTestPhones(4);
  const adminHeaders = {
    authorization: `Bearer ${admin.token}`,
    'content-type': 'application/json',
  };

  const pendingAssignment = await submitEnterpriseLead(
    baseUrl,
    '暖益分页甲',
    '梁小习',
    contactPhones[0]!,
  );
  const pendingFollow = await submitEnterpriseLead(
    baseUrl,
    '暖益分页乙',
    '孙小习',
    contactPhones[1]!,
  );
  const following = await submitJobseekerLead(
    baseUrl,
    '分页求职丙',
    contactPhones[2]!,
    '希望找客服工作',
  );
  const completed = await submitJobseekerLead(
    baseUrl,
    '分页求职丁',
    contactPhones[3]!,
    '希望找文员工作',
  );
  const invalidPhone = await requestJson<{ message: string }>(
    baseUrl,
    '/api/v1/marketing/contact-leads',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        identity: 'enterprise',
        companyName: '暖益科技',
        contactName: '梁小习',
        position: '招聘负责人',
        phone: '12345',
      }),
    },
  );
  assert.equal(invalidPhone.status, 400);
  assert.equal(invalidPhone.body.message, '联系电话格式无效');

  await prisma.marketingContactLead.update({
    where: { id: pendingAssignment.leadId },
    data: { createdAt: new Date('2026-07-01T10:00:00.000Z') },
  });
  await prisma.marketingContactLead.update({
    where: { id: pendingFollow.leadId },
    data: { createdAt: new Date('2026-07-02T10:00:00.000Z') },
  });
  await prisma.marketingContactLead.update({
    where: { id: following.leadId },
    data: { createdAt: new Date('2026-07-03T10:00:00.000Z') },
  });
  await prisma.marketingContactLead.update({
    where: { id: completed.leadId },
    data: { createdAt: new Date('2026-07-04T10:00:00.000Z') },
  });

  await expectStatus(
    baseUrl,
    `/api/v1/admin/marketing/contact-leads/${pendingFollow.leadId}/assign`,
    adminHeaders,
    { assignedTo: 'service-staff-1' },
    'pending_follow',
  );
  await expectStatus(
    baseUrl,
    `/api/v1/admin/marketing/contact-leads/${following.leadId}/assign`,
    adminHeaders,
    { assignedTo: 'service-staff-1' },
    'pending_follow',
  );
  const followed = await requestJson<ApiResponse<LeadDetail>>(
    baseUrl,
    `/api/v1/admin/marketing/contact-leads/${following.leadId}/follow-records`,
    {
      method: 'POST',
      headers: {
        ...adminHeaders,
        'x-admin-session-account-id': 'forged-admin',
      },
      body: JSON.stringify({
        contactTarget: 'jobseeker',
        note: '已回访',
        nextFollowAt: '2026-07-10T10:00:00.000Z',
      }),
    },
  );
  assert.equal(followed.status, 201);
  assert.equal(followed.body.data.status, 'following');
  assert.equal(followed.body.data.followRecords[0].operatorId, admin.accountId);
  await expectStatus(
    baseUrl,
    `/api/v1/admin/marketing/contact-leads/${completed.leadId}/assign`,
    adminHeaders,
    { assignedTo: 'service-staff-1' },
    'pending_follow',
  );
  await expectStatus(
    baseUrl,
    `/api/v1/admin/marketing/contact-leads/${completed.leadId}/complete`,
    adminHeaders,
    { completionReason: 'signed_up' },
    'completed',
  );

  const unauthorized = await requestJson<unknown>(
    baseUrl,
    '/api/v1/admin/marketing/contact-leads',
  );
  assert.equal(unauthorized.status, 401);
  const forbidden = await requestJson<unknown>(
    baseUrl,
    '/api/v1/admin/marketing/contact-leads',
    {
      headers: {
        authorization: `Bearer ${denied.token}`,
        'x-admin-session-account-id': admin.accountId,
      },
    },
  );
  assert.equal(forbidden.status, 403);

  const firstPage = await getList(baseUrl, adminHeaders, '?page=1&pageSize=2');
  assert.deepEqual(firstPage.pagination, {
    page: 1,
    pageSize: 2,
    totalItems: 4,
    totalPages: 2,
    hasMore: true,
  });
  assert.deepEqual(
    firstPage.items.map((item) => item.leadId),
    [completed.leadId, following.leadId],
  );
  assert.deepEqual(firstPage.statusCounts, {
    pending_assignment: 1,
    pending_follow: 1,
    following: 1,
    completed: 1,
  });

  const secondPage = await getList(baseUrl, adminHeaders, '?page=2&pageSize=2');
  assert.deepEqual(secondPage.pagination, {
    page: 2,
    pageSize: 2,
    totalItems: 4,
    totalPages: 2,
    hasMore: false,
  });
  assert.deepEqual(
    secondPage.items.map((item) => item.leadId),
    [pendingFollow.leadId, pendingAssignment.leadId],
  );
  const beyondPage = await getList(baseUrl, adminHeaders, '?page=3&pageSize=2');
  assert.equal(beyondPage.items.length, 0);
  assert.equal(beyondPage.pagination.totalItems, 4);

  const keyword = await getList(
    baseUrl,
    adminHeaders,
    `?keyword=${encodeURIComponent('客服')}`,
  );
  assert.deepEqual(
    keyword.items.map((item) => item.leadId),
    [following.leadId],
  );
  assert.deepEqual(keyword.statusCounts, {
    pending_assignment: 0,
    pending_follow: 0,
    following: 1,
    completed: 0,
  });
  const dateRange = await getList(
    baseUrl,
    adminHeaders,
    '?dateFrom=2026-07-02&dateTo=2026-07-03',
  );
  assert.deepEqual(
    dateRange.items.map((item) => item.leadId),
    [following.leadId, pendingFollow.leadId],
  );
  const statusFiltered = await getList(
    baseUrl,
    adminHeaders,
    '?identity=jobseeker&status=following',
  );
  assert.deepEqual(
    statusFiltered.items.map((item) => item.leadId),
    [following.leadId],
  );
  assert.deepEqual(statusFiltered.statusCounts, {
    pending_assignment: 0,
    pending_follow: 0,
    following: 1,
    completed: 1,
  });

  for (const query of [
    '?page=0',
    '?pageSize=101',
    '?identity=unknown',
    '?status=new',
    '?dateFrom=invalid',
    '?dateFrom=2026-07-04&dateTo=2026-07-01',
  ]) {
    const invalid = await requestJson<unknown>(
      baseUrl,
      `/api/v1/admin/marketing/contact-leads${query}`,
      { headers: adminHeaders },
    );
    assert.equal(invalid.status, 400, query);
  }

  await app.close();
  app = await createApp();
  await app.listen(0, '127.0.0.1');
  baseUrl = await app.getUrl();
  prisma = app.get(PrismaService);
  const afterRestart = await getList(
    baseUrl,
    adminHeaders,
    '?identity=jobseeker',
  );
  assert.deepEqual(
    afterRestart.items.map((item) => item.leadId),
    [completed.leadId, following.leadId],
  );
  assert.deepEqual(afterRestart.statusCounts, {
    pending_assignment: 0,
    pending_follow: 0,
    following: 1,
    completed: 1,
  });

  const detail = await requestJson<ApiResponse<LeadDetail>>(
    baseUrl,
    `/api/v1/admin/marketing/contact-leads/${completed.leadId}`,
    { headers: adminHeaders },
  );
  assert.equal(detail.status, 200);
  assert.equal(detail.body.data.completionReason, 'signed_up');

  await clearMarketingContactLeadTables(prisma);
  const contactAccounts = await prisma.authAccount.findMany({
    where: { phone: { in: contactPhones } },
    select: { id: true },
  });
  await prisma.authSession.deleteMany({
    where: { accountId: { in: contactAccounts.map((account) => account.id) } },
  });
  await prisma.authAccount.deleteMany({
    where: { id: { in: contactAccounts.map((account) => account.id) } },
  });
  await prisma.authSession.deleteMany({
    where: { accountId: { in: [admin.accountId, denied.accountId] } },
  });
  await prisma.rbacAccountRole.deleteMany({
    where: { accountId: { in: [admin.accountId, denied.accountId] } },
  });
  await prisma.authAccount.deleteMany({
    where: { id: { in: [admin.accountId, denied.accountId] } },
  });
  await app.close();
}

function createTestPhones(count: number): string[] {
  const base = Math.floor(Math.random() * 9_000_000_000);
  return Array.from(
    { length: count },
    (_, index) => `1${String(base + index).padStart(10, '0')}`,
  );
}

async function createApp() {
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.init();
  return app;
}

async function createAdminSession(
  prisma: PrismaService,
  baseUrl: string,
  roleCode: 'platform_admin' | 'auditor',
) {
  const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({
    where: { surface: 'platform', code: roleCode },
  });
  const account = await prisma.authAccount.create({
    data: {
      surface: 'admin',
      accountKey: `marketing-${roleCode}-${Date.now()}-${Math.random()}`,
      phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`,
      passwordHash: password.passwordHash,
      passwordSalt: password.passwordSalt,
      status: 'active',
    },
  });
  await prisma.rbacAccountRole.create({
    data: { accountId: account.id, roleId: role.id },
  });
  const login = await requestJson<{ token: string }>(
    baseUrl,
    '/api/v1/admin/auth/login/password',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({ credential: account.phone, password: '123456' }),
    },
  );
  assert.equal(login.status, 201);
  return { accountId: account.id, token: login.body.token };
}

async function submitEnterpriseLead(
  baseUrl: string,
  companyName: string,
  contactName: string,
  phone: string,
): Promise<LeadSubmission> {
  const response = await requestJson<ApiResponse<LeadSubmission>>(
    baseUrl,
    '/api/v1/marketing/contact-leads',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        identity: 'enterprise',
        companyName,
        contactName,
        position: '招聘负责人',
        phone,
      }),
    },
  );
  assert.equal(response.status, 201);
  assert.equal(response.body.success, true);
  return response.body.data;
}

async function submitJobseekerLead(
  baseUrl: string,
  jobseekerName: string,
  phone: string,
  selfJobSeeking: string,
): Promise<LeadSubmission> {
  const response = await requestJson<ApiResponse<LeadSubmission>>(
    baseUrl,
    '/api/v1/marketing/contact-leads',
    {
      method: 'POST',
      headers: { 'content-type': 'application/json' },
      body: JSON.stringify({
        identity: 'jobseeker',
        jobseekerName,
        jobseekerPhone: phone,
        selfJobSeeking,
        disabilityType: '肢体',
        disabilityLevel: '二级',
        hasCertificate: '有',
      }),
    },
  );
  assert.equal(response.status, 201);
  return response.body.data;
}

async function expectStatus(
  baseUrl: string,
  path: string,
  headers: HeadersInit,
  body: Record<string, string>,
  expectedStatus: string,
) {
  const response = await requestJson<ApiResponse<LeadDetail>>(baseUrl, path, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  });
  assert.equal(response.status, 201);
  assert.equal(response.body.data.status, expectedStatus);
}

async function getList(
  baseUrl: string,
  headers: HeadersInit,
  query: string,
): Promise<LeadList> {
  const response = await requestJson<ApiResponse<LeadList>>(
    baseUrl,
    `/api/v1/admin/marketing/contact-leads${query}`,
    { headers },
  );
  assert.equal(response.status, 200);
  return response.body.data;
}

async function requestJson<T>(
  baseUrl: string,
  path: string,
  init?: RequestInit,
): Promise<HttpResponse<T>> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: (await response.json()) as T };
}

if (process.argv[1]?.endsWith('marketing-contact-lead-http-contract.test.ts')) {
  void runMarketingContactLeadHttpContract().then(() => {
    console.log('marketing contact lead http contract passed');
  });
}
