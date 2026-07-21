import assert from 'node:assert/strict';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';

async function clearMarketingContactLeadTables(prisma: PrismaService) {
  await prisma.marketingContactLeadFollowRecord.deleteMany();
  await prisma.marketingContactLead.deleteMany();
}

export async function runMarketingContactLeadHttpContract() {
  assert.ok(process.env.DATABASE_URL, 'DATABASE_URL is required for marketing contact lead http contract');

  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.init();
  const prisma = app.get(PrismaService);
  await clearMarketingContactLeadTables(prisma);
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  const password = createPasswordHash('123456');
  const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'platform', code: 'platform_admin' } });
  const account = await prisma.authAccount.create({ data: { surface: 'admin', accountKey: `marketing-admin-${Date.now()}`, phone: `1${String(Date.now()).slice(-10)}`, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active' } });
  await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } });
  const login = await requestJson(baseUrl, '/api/v1/admin/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential: account.phone, password: '123456' }) });
  assert.equal(login.status, 201);
  const adminHeaders = { authorization: `Bearer ${login.body.token}`, 'content-type': 'application/json' };

  const enterprise = await requestJson(baseUrl, '/api/v1/marketing/contact-leads', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      identity: 'enterprise',
      companyName: '暖益科技',
      contactName: '梁小习',
      position: '招聘负责人',
      phone: '13812345678',
    }),
  });
  assert.equal(enterprise.status, 201);
  assert.equal(enterprise.body.success, true);
  assert.equal(enterprise.body.data.leadType, 'enterprise');
  assert.equal(typeof enterprise.body.data.leadId, 'string');

  const jobseeker = await requestJson(baseUrl, '/api/v1/marketing/contact-leads', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      identity: 'jobseeker',
      jobseekerName: '小暖',
      jobseekerPhone: '13912345678',
      selfJobSeeking: '希望找客服工作',
      disabilityType: '肢体',
      disabilityLevel: '二级',
      hasCertificate: '有',
    }),
  });
  assert.equal(jobseeker.status, 201);
  assert.equal(jobseeker.body.data.leadType, 'jobseeker');

  const invalidPhone = await requestJson(baseUrl, '/api/v1/marketing/contact-leads', {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({
      identity: 'enterprise',
      companyName: '暖益科技',
      contactName: '梁小习',
      position: '招聘负责人',
      phone: '12345',
    }),
  });
  assert.equal(invalidPhone.status, 400);
  assert.equal(invalidPhone.body.message, '联系电话格式无效');

  const unauthorized = await requestJson(baseUrl, '/api/v1/admin/marketing/contact-leads');
  assert.equal(unauthorized.status, 401);
  const list = await requestJson(baseUrl, '/api/v1/admin/marketing/contact-leads', { headers: adminHeaders });
  assert.equal(list.status, 200);
  assert.equal(list.body.data.items.length, 2);

  const leadId = enterprise.body.data.leadId as string;
  const assigned = await requestJson(baseUrl, `/api/v1/admin/marketing/contact-leads/${leadId}/assign`, {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ assignedTo: 'service-staff-1' }),
  });
  assert.equal(assigned.status, 201);
  assert.equal(assigned.body.data.status, 'pending_follow');

  const followed = await requestJson(baseUrl, `/api/v1/admin/marketing/contact-leads/${leadId}/follow-records`, {
    method: 'POST',
    headers: { ...adminHeaders, 'x-admin-session-account-id': 'forged-admin' },
    body: JSON.stringify({ contactTarget: 'enterprise', note: '已回访', nextFollowAt: '2026-07-10T10:00:00.000Z' }),
  });
  assert.equal(followed.status, 201);
  assert.equal(followed.body.data.status, 'following');
  assert.equal(followed.body.data.followRecords.length, 1);
  assert.equal(followed.body.data.followRecords[0].operatorId, account.id);

  const completed = await requestJson(baseUrl, `/api/v1/admin/marketing/contact-leads/${leadId}/complete`, {
    method: 'POST',
    headers: adminHeaders,
    body: JSON.stringify({ completionReason: 'signed_up' }),
  });
  assert.equal(completed.status, 201);
  assert.equal(completed.body.data.status, 'completed');
  assert.equal(completed.body.data.completionReason, 'signed_up');

  const detail = await requestJson(baseUrl, `/api/v1/admin/marketing/contact-leads/${leadId}`, { headers: adminHeaders });
  assert.equal(detail.status, 200);
  assert.equal(detail.body.data.leadId, leadId);
  assert.equal(detail.body.data.followRecords.length, 1);

  await clearMarketingContactLeadTables(prisma);
  await prisma.authSession.deleteMany({ where: { accountId: account.id } });
  await prisma.rbacAccountRole.deleteMany({ where: { accountId: account.id } });
  await prisma.authAccount.delete({ where: { id: account.id } });
  await app.close();
}

async function requestJson(
  baseUrl: string,
  path: string,
  init?: RequestInit,
): Promise<{ status: number; body: any }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return {
    status: response.status,
    body: await response.json(),
  };
}

if (process.argv[1]?.endsWith('marketing-contact-lead-http-contract.test.ts')) {
  void runMarketingContactLeadHttpContract().then(() => {
    console.log('marketing contact lead http contract passed');
  });
}
