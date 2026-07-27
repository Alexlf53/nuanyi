import 'reflect-metadata';

import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { NestFactory } from '@nestjs/core';
import { EnterpriseRoleCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

interface ApiSuccess<T> {
  success: true;
  data: T;
}

interface ApiError {
  message?: string;
}

interface Submission {
  leadId: string;
  leadType: 'enterprise' | 'jobseeker';
  registrationSurface: 'enterprise' | 'miniapp';
}

async function main() {
  assert.ok(process.env.DATABASE_URL?.trim(), 'DATABASE_URL is required');
  process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real';
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const suffix = randomUUID();
  const phones = [0, 1, 2, 3].map((offset) => `1${String(Date.now() + offset).slice(-10)}`);
  const app = await NestFactory.create(AppModule, { logger: false });
  app.setGlobalPrefix('api/v1');
  await app.listen(0, '127.0.0.1');
  const baseUrl = await app.getUrl();
  const prisma = app.get(PrismaService);
  const leadIds: string[] = [];

  try {
    const enterprise = await submitEnterprise(baseUrl, phones[0]!, suffix);
    leadIds.push(enterprise.leadId);
    assert.deepEqual(enterprise, {
      leadId: enterprise.leadId,
      leadType: 'enterprise',
      registrationSurface: 'enterprise',
    });
    const enterpriseAccount = await prisma.authAccount.findFirstOrThrow({
      where: { surface: 'enterprise', phone: phones[0] },
      include: { roleBindings: { include: { role: true } } },
    });
    assert.equal(enterpriseAccount.passwordHash, '');
    assert.equal(enterpriseAccount.passwordSalt, '');
    assert.equal(enterpriseAccount.mustChangePassword, true);
    assert.equal(enterpriseAccount.companyId?.startsWith('marketing-company-'), true);
    assert.equal(enterpriseAccount.roleBindings.some((binding) => binding.role.code === EnterpriseRoleCode.Admin), true);
    assert.equal(await prisma.marketingContactLead.count({ where: { id: enterprise.leadId } }), 1);
    assert.equal(await prisma.companyOnboardingAuditTask.count({ where: { companyId: enterpriseAccount.companyId! } }), 0);

    const enterpriseSms = await sendCode(baseUrl, 'enterprise', phones[0]!);
    const enterpriseLogin = await request<{ roles: string[]; companyId: string; mustChangePassword: boolean }>(
      baseUrl,
      '/api/v1/enterprise/auth/login/sms',
      { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ phone: phones[0], code: enterpriseSms }) },
    );
    assert.equal(enterpriseLogin.status, 201, JSON.stringify(enterpriseLogin.body));
    assert.deepEqual(enterpriseLogin.body.roles, [EnterpriseRoleCode.Admin]);
    assert.equal(enterpriseLogin.body.companyId, enterpriseAccount.companyId);
    assert.equal(enterpriseLogin.body.mustChangePassword, true);

    const jobseeker = await submitJobseeker(baseUrl, phones[1]!, suffix);
    leadIds.push(jobseeker.leadId);
    assert.equal(jobseeker.registrationSurface, 'miniapp');
    const miniappAccount = await prisma.authAccount.findFirstOrThrow({ where: { surface: 'miniapp', phone: phones[1] } });
    assert.equal(miniappAccount.passwordHash, '');
    assert.equal(miniappAccount.passwordSalt, '');
    assert.equal(miniappAccount.userId?.startsWith('marketing-user-'), true);
    assert.equal(await prisma.disabilityCertificationApplication.count({ where: { userId: miniappAccount.userId! } }), 0);
    assert.equal(await prisma.disabledMemberProfile.count({ where: { userId: miniappAccount.userId! } }), 0);
    assert.equal(await prisma.candidateProfile.count({ where: { userId: miniappAccount.userId! } }), 0);
    const miniappSms = await sendCode(baseUrl, 'miniapp', phones[1]!);
    const miniappLogin = await request<{ userId: string }>(
      baseUrl,
      '/api/v1/miniapp/auth/login/sms',
      { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ phone: phones[1], code: miniappSms }) },
    );
    assert.equal(miniappLogin.status, 201, JSON.stringify(miniappLogin.body));
    assert.equal(miniappLogin.body.userId, miniappAccount.userId);

    const countsBeforeDuplicate = await counts(prisma, phones[0]!);
    const duplicateEnterprise = await request<ApiError>(baseUrl, '/api/v1/marketing/contact-leads', {
      method: 'POST', headers: jsonHeaders, body: JSON.stringify(enterpriseBody(phones[0]!, suffix)),
    });
    assert.equal(duplicateEnterprise.status, 409);
    assert.equal(duplicateEnterprise.body.message, '手机号已注册公司端');
    assert.deepEqual(await counts(prisma, phones[0]!), countsBeforeDuplicate);

    const crossSurface = await submitJobseeker(baseUrl, phones[0]!, `${suffix}-cross`);
    leadIds.push(crossSurface.leadId);
    assert.equal(crossSurface.registrationSurface, 'miniapp');
    assert.equal(await prisma.authAccount.count({ where: { phone: phones[0] } }), 2);

    const concurrentPayload = enterpriseBody(phones[2]!, `${suffix}-concurrent`);
    const concurrent = await Promise.all([
      request<ApiSuccess<Submission> | ApiError>(baseUrl, '/api/v1/marketing/contact-leads', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(concurrentPayload) }),
      request<ApiSuccess<Submission> | ApiError>(baseUrl, '/api/v1/marketing/contact-leads', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(concurrentPayload) }),
    ]);
    assert.deepEqual(concurrent.map((response) => response.status).sort(), [201, 409]);
    const concurrentCreated = concurrent.find((response) => response.status === 201)!;
    const concurrentLead = (concurrentCreated.body as ApiSuccess<Submission>).data;
    leadIds.push(concurrentLead.leadId);
    assert.equal(await prisma.marketingContactLead.count({ where: { phone: phones[2], identity: 'enterprise' } }), 1);
    assert.equal(await prisma.authAccount.count({ where: { phone: phones[2], surface: 'enterprise' } }), 1);

    const invalid = await request<ApiError>(baseUrl, '/api/v1/marketing/contact-leads', {
      method: 'POST', headers: jsonHeaders, body: JSON.stringify({ ...enterpriseBody(phones[3]!, suffix), phone: '12345' }),
    });
    assert.equal(invalid.status, 400);
    assert.equal(await prisma.marketingContactLead.count({ where: { phone: phones[3] } }), 0);
    assert.equal(await prisma.authAccount.count({ where: { phone: phones[3] } }), 0);

    assert.equal(await prisma.auditLog.count({ where: { targetObject: { in: leadIds.map((leadId) => `线索:${leadId}`) }, actionLabel: '官网注册账号', result: '成功' } }), leadIds.length);
  } finally {
    const accounts = await prisma.authAccount.findMany({ where: { phone: { in: phones } }, select: { id: true } });
    await prisma.authSession.deleteMany({ where: { accountId: { in: accounts.map((account) => account.id) } } });
    await prisma.auditLog.deleteMany({ where: { targetObject: { in: leadIds.map((leadId) => `线索:${leadId}`) } } });
    await prisma.marketingContactLead.deleteMany({ where: { id: { in: leadIds } } });
    await prisma.authAccount.deleteMany({ where: { id: { in: accounts.map((account) => account.id) } } });
    await app.close();
    delete process.env.NUNYI_API_SESSION_SOURCE_MODE;
    delete process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED;
  }
}

const jsonHeaders = { 'content-type': 'application/json' };

function enterpriseBody(phone: string, suffix: string) {
  return { identity: 'enterprise', companyName: `官网企业-${suffix}`, contactName: '官网联系人', position: '招聘负责人', phone };
}

function jobseekerBody(phone: string, suffix: string) {
  return { identity: 'jobseeker', jobseekerName: `官网求职者-${suffix}`, jobseekerPhone: phone, selfJobSeeking: '希望找客服工作', disabilityType: '肢体', disabilityLevel: '二级', hasCertificate: '有' };
}

async function submitEnterprise(baseUrl: string, phone: string, suffix: string): Promise<Submission> {
  const response = await request<ApiSuccess<Submission>>(baseUrl, '/api/v1/marketing/contact-leads', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(enterpriseBody(phone, suffix)) });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body.data;
}

async function submitJobseeker(baseUrl: string, phone: string, suffix: string): Promise<Submission> {
  const response = await request<ApiSuccess<Submission>>(baseUrl, '/api/v1/marketing/contact-leads', { method: 'POST', headers: jsonHeaders, body: JSON.stringify(jobseekerBody(phone, suffix)) });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body.data;
}

async function sendCode(baseUrl: string, surface: 'enterprise' | 'miniapp', phone: string): Promise<string> {
  const response = await request<{ code: string }>(baseUrl, `/api/v1/${surface}/auth/send-sms-code`, { method: 'POST', headers: jsonHeaders, body: JSON.stringify({ phone, scene: 'login' }) });
  assert.equal(response.status, 201, JSON.stringify(response.body));
  return response.body.code;
}

async function counts(prisma: PrismaService, phone: string) {
  return {
    leads: await prisma.marketingContactLead.count({ where: { phone } }),
    accounts: await prisma.authAccount.count({ where: { phone } }),
  };
}

async function request<T>(baseUrl: string, path: string, init?: RequestInit): Promise<{ status: number; body: T }> {
  const response = await fetch(`${baseUrl}${path}`, init);
  return { status: response.status, body: await response.json() as T };
}

void main().then(() => console.log('marketing contact auto-account PostgreSQL HTTP contract passed'));
