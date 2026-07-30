import 'reflect-metadata';
import assert from 'node:assert/strict';
import { NestFactory } from '@nestjs/core';
import { AppModule } from '../src/app.module';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { DisabilityCertificationDomainService } from '../src/modules/domain/disability-certification/disability-certification.domain-service';

async function request(url: string, path: string, init?: RequestInit) { const response = await fetch(`${url}${path}`, init); return { status: response.status, body: await response.json() as { success?: boolean; data?: { items?: Array<Record<string, string>> } } }; }
async function main() {
  assert.ok(process.env.DATABASE_URL); process.env.NUNYI_API_SESSION_SOURCE_MODE = 'real'; process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false }); app.setGlobalPrefix('api/v1'); await app.listen(0, '127.0.0.1'); const url = await app.getUrl(); const prisma = app.get(PrismaService);
  const ids: string[] = [];
  try {
    const suffix = Date.now(); const companyId = `admin-auth-company-${suffix}`;
    const companies = app.get(CompanyOnboardingDomainService); const jobs = app.get(JobPostingDomainService); const disabilities = app.get(DisabilityCertificationDomainService);
    await companies.submit({ companyId, adminMobile: '13800000000', companyName: `权限企业${suffix}`, companyShortName: '权限企业', unifiedSocialCreditCode: `91330100${String(suffix).slice(-10)}`, legalPersonName: '王五', companyNature: '民营企业', industry: '互联网/软件/信息技术', registeredAddress: '杭州', accessibilityTags: [], recruitmentContactName: '赵六', recruitmentContactMobile: '13800000001', businessLicenseFile: { fileId: `license-${suffix}`, fileName: 'license.png', fileUrl: '/materials/dev/license.png' } }, { enableThirdPartyVerification: false, enablePlatformAudit: false });
    const job = jobs.saveDraft({ companyId, companyName: `权限企业${suffix}`, accountId: 'enterprise-auth-truth', companyAuthStatus: 'approved', title: '权限岗位', salaryMode: 'negotiable', salaryRange: null, salaryMin: null, salaryMax: null, salaryMonths: null, headcount: 1, experienceRequirement: '不限', educationRequirement: '不限', description: '岗位详情', province: '浙江省', city: '杭州市', address: '地址', latitude: 30, longitude: 120 });
    jobs.submitForAudit(job.jobId, { companyId, accountId: 'enterprise-auth-truth' });
    await disabilities.submit({ userId: `admin-auth-user-${suffix}`, applicantRealName: '审核权限求职者', disabilityType: '肢体', disabilityLevel: '三级', certificateNumber: `330106${suffix}`, materials: [{ fileName: 'cert.png', fileUrl: '/materials/dev/cert.png' }] });
    const makeToken = async (roleCode: string) => { const password = createPasswordHash('123456'); const role = await prisma.rbacRole.findFirstOrThrow({ where: { surface: 'platform', code: roleCode } }); const account = await prisma.authAccount.create({ data: { surface: 'admin', accountKey: `admin-auth-truth-${roleCode}-${Date.now()}-${Math.random()}`, phone: `1${String(Date.now() + Math.floor(Math.random() * 999)).slice(-10)}`, passwordHash: password.passwordHash, passwordSalt: password.passwordSalt, status: 'active' } }); ids.push(account.id); await prisma.rbacAccountRole.create({ data: { accountId: account.id, roleId: role.id } }); const login = await request(url, '/api/v1/admin/auth/login/password', { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ credential: account.phone, password: '123456' }) }); assert.equal(login.status, 201); return (login.body as { token: string }).token; };
    const admin = await makeToken('platform_admin'); const denied = await makeToken('auditor');
    const paths = [
      ['/api/v1/admin/entities/disabled-persons', 'userId'], ['/api/v1/admin/entities/companies', 'companyId'], ['/api/v1/admin/entities/jobs', 'jobId'], ['/api/v1/admin/interviews', 'interviewId'],
    ] as const;
    for (const [path, idKey] of paths) { assert.equal((await request(url, path)).status, 401); assert.equal((await request(url, path, { headers: { authorization: `Bearer ${denied}` } })).status, 403); const allowed = await request(url, path, { headers: { authorization: `Bearer ${admin}`, 'x-admin-session-account-id': 'forged' } }); assert.equal(allowed.status, 200, path); const id = allowed.body.data?.items?.[0]?.[idKey]; assert.ok(id, `${path} requires a seeded detail record`); const detailPath = `${path}/${encodeURIComponent(id)}`; assert.equal((await request(url, detailPath)).status, 401); assert.equal((await request(url, detailPath, { headers: { authorization: `Bearer ${denied}` } })).status, 403); assert.equal((await request(url, detailPath, { headers: { authorization: `Bearer ${admin}`, 'x-admin-session-account-id': 'forged' } })).status, 200); }
  } finally { await prisma.authSession.deleteMany({ where: { accountId: { in: ids } } }); await prisma.rbacAccountRole.deleteMany({ where: { accountId: { in: ids } } }); await prisma.authAccount.deleteMany({ where: { id: { in: ids } } }); await app.close(); }
}
void main().then(() => console.log('admin read write auth truth http contract passed')).catch((error) => { console.error(error); process.exitCode = 1; });
