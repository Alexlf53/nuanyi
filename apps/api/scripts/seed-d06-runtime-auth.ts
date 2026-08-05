import 'reflect-metadata';

import { NestFactory } from '@nestjs/core';
import { AuditStatus, AuditType, EnterprisePermissionCode, JobStatus, PlatformPermissionCode } from '@nuanyi/shared-kernel';

import { AppModule } from '../src/app.module';
import { JobPostingDomainService } from '../src/modules/domain/jobs/job-posting.domain-service';
import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';
import { PrismaService } from '../src/modules/foundation/database/prisma.service';

const companyId = process.env.NUNYI_D06_ENTERPRISE_COMPANY_ID ?? 'd06-enterprise-company';
const candidateUserId = process.env.NUNYI_D06_CANDIDATE_USER_ID ?? 'd06-candidate-user';
const password = process.env.NUNYI_D06_PASSWORD ?? 'D06LocalPass2026';
const candidatePhone = process.env.NUNYI_D06_CANDIDATE_PHONE ?? '13900006001';
const enterprisePhone = process.env.NUNYI_D06_ENTERPRISE_PHONE ?? '13800006002';
const adminPhone = process.env.NUNYI_D06_ADMIN_PHONE ?? '13700006003';
const jobTitle = process.env.NUNYI_D06_JOB_TITLE ?? 'D06 本地 E2E 已发布职位';

function assertLocalDevelopmentDatabase(): void {
  if (process.env.NODE_ENV === 'production') {
    throw new Error('D06 local seed is disabled in production');
  }
  if (process.env.NUNYI_LOCAL_DEV_SEED !== '1') {
    throw new Error('NUNYI_LOCAL_DEV_SEED=1 is required for D06 local seed');
  }
  const databaseUrl = process.env.DATABASE_URL;
  if (!databaseUrl) throw new Error('DATABASE_URL is required for D06 local seed');
  const url = new URL(databaseUrl);
  if (url.protocol !== 'postgresql:' || !['127.0.0.1', 'localhost'].includes(url.hostname)) {
    throw new Error('D06 local seed only allows a local PostgreSQL DATABASE_URL');
  }
}

async function upsertAccount(
  prisma: PrismaService,
  input: { accountKey: string; phone: string; surface: 'miniapp' | 'enterprise' | 'admin'; userId?: string; companyId?: string; role?: { surface: string; code: string } },
) {
  const credentials = createPasswordHash(password);
  const { role: roleInput, ...accountInput } = input;
  const account = await prisma.authAccount.upsert({
    where: { accountKey: accountInput.accountKey },
    create: { ...accountInput, passwordHash: credentials.passwordHash, passwordSalt: credentials.passwordSalt, status: 'active' },
    update: { phone: input.phone, userId: input.userId ?? null, companyId: input.companyId ?? null, passwordHash: credentials.passwordHash, passwordSalt: credentials.passwordSalt, status: 'active' },
  });
  if (!roleInput) return account;
  const role = await ensureRole(prisma, roleInput.surface, roleInput.code);
  await prisma.rbacAccountRole.upsert({ where: { accountId_roleId: { accountId: account.id, roleId: role.id } }, create: { accountId: account.id, roleId: role.id }, update: {} });
  return account;
}

async function ensureRole(prisma: PrismaService, surface: string, code: string) {
  const permissionCodes = surface === 'platform'
    ? Object.values(PlatformPermissionCode)
    : Object.values(EnterprisePermissionCode);
  for (const permissionCode of permissionCodes) {
    await prisma.rbacPermission.upsert({
      where: { code: permissionCode },
      create: { code: permissionCode, surface, name: permissionCode, type: 'button', description: 'D06 本地 seed 权限' },
      update: {},
    });
  }
  const role = await prisma.rbacRole.upsert({
    where: { surface_code: { surface, code } },
    create: { id: `${surface}:${code}`, surface, code, name: code },
    update: {},
  });
  for (const permissionCode of permissionCodes) {
    await prisma.rbacRolePermission.upsert({ where: { roleId_permissionCode: { roleId: role.id, permissionCode } }, create: { roleId: role.id, permissionCode }, update: {} });
  }
  return role;
}

async function seedPublishedJob(prisma: PrismaService, jobs: JobPostingDomainService, enterpriseAccountId: string): Promise<string> {
  const existing = await prisma.job.findFirst({ where: { companyId, title: jobTitle, status: JobStatus.Published }, select: { id: true } });
  if (existing) return existing.id;
  const draft = await jobs.saveDraftRuntime({
    companyId,
    companyName: 'D06 本地企业',
    accountId: enterpriseAccountId,
    companyAuthStatus: 'approved',
    title: jobTitle,
    salaryMode: 'range',
    salaryRange: { min: 6000, max: 9000, months: 12 },
    salaryMin: 6000,
    salaryMax: 9000,
    salaryMonths: 12,
    headcount: 1,
    experienceRequirement: '1-3年',
    educationRequirement: '大专',
    tags: ['D06', '本地 E2E'],
    accessibilityTags: ['可远程'],
    description: '用于小程序 D06 投递真实 E2E 的本地已发布职位。',
    province: '浙江省', city: '杭州市', district: '西湖区', address: '暖益路 88 号', latitude: 30.123456, longitude: 120.123456,
  });
  const pending = await jobs.submitForAuditRuntime(draft.jobId, { companyId, accountId: enterpriseAccountId });
  const approved = await jobs.reviewRuntime({ auditTaskId: pending.auditTaskId ?? '', reviewerId: 'd06-local-admin', result: 'approved' });
  const published = await jobs.publishRuntime(approved.jobId, { companyId, accountId: enterpriseAccountId });
  return published.jobId;
}

async function seedCandidateEligibility(prisma: PrismaService) {
  const now = new Date();
  const resume = {
    resumeId: `resume-${candidateUserId}`,
    userId: candidateUserId,
    basicInfo: { name: 'D06 求职者', mobile: candidatePhone, gender: '女', birthMonth: '1990-01', highestEducation: '本科', workYears: '3-5年' },
    disabilityInfo: { disabilityType: '肢体残疾', disabilityLevel: '三级', disabilityAuthStatus: 'approved', disabilityCertificateNumber: 'D06-CERT-001' },
    jobExpectations: [{ expectationId: `expectation-${candidateUserId}`, title: '客服专员', cities: ['杭州市'], salaryExpectation: '5000-8000', industries: ['生活服务'] }],
    experienceSummary: { educationExperiences: [{ school: '杭州职业技术学院', degree: '本科', major: '电子商务' }], workExperiences: [], skills: ['普通话', '电脑操作'] },
    accessibilityTags: ['无障碍办公'],
    attachments: [],
    completenessScore: 100,
    missingRequiredFields: [],
    updatedAt: now.toISOString(),
  };
  await prisma.candidateProfile.upsert({
    where: { userId: candidateUserId },
    create: { userId: candidateUserId, resume },
    update: { resume },
  });
  await prisma.disabilityCertificationApplication.upsert({
    where: { auditTaskId: `d06-certification-${candidateUserId}` },
    create: {
      auditTaskId: `d06-certification-${candidateUserId}`,
      auditType: AuditType.DisabilityCertificate,
      userId: candidateUserId,
      applicantName: 'D06 求职者',
      applicantMobile: candidatePhone,
      applicantMobileMasked: '139****6001',
      applicantRealName: 'D06 求职者',
      disabilityType: '肢体残疾',
      disabilityLevel: '三级',
      certificateNumber: 'D06-CERT-001',
      certificateNumberMasked: 'D06-****-001',
      status: AuditStatus.Approved,
      submittedAt: now,
      reviewedAt: now,
      latestUpdatedAt: now,
      reviewerId: 'd06-local-admin',
    },
    update: { status: AuditStatus.Approved, reviewedAt: now, latestUpdatedAt: now, reviewerId: 'd06-local-admin' },
  });
}

async function main() {
  assertLocalDevelopmentDatabase();
  process.env.NUNYI_API_DISABLE_DEFAULT_DEV_SEED = '1';
  const app = await NestFactory.create(AppModule, { logger: false });
  await app.init();
  try {
    const prisma = app.get(PrismaService);
    const candidate = await upsertAccount(prisma, { accountKey: 'd06-candidate', phone: candidatePhone, surface: 'miniapp', userId: candidateUserId });
    const enterprise = await upsertAccount(prisma, { accountKey: 'd06-enterprise', phone: enterprisePhone, surface: 'enterprise', companyId, role: { surface: 'enterprise', code: 'enterprise_admin' } });
    const admin = await upsertAccount(prisma, { accountKey: 'd06-admin', phone: adminPhone, surface: 'admin', role: { surface: 'platform', code: 'platform_admin' } });
    await seedCandidateEligibility(prisma);
    const jobId = await seedPublishedJob(prisma, app.get(JobPostingDomainService), enterprise.id);
    console.log(JSON.stringify({ NUNYI_D06_CANDIDATE_PHONE: candidate.phone, NUNYI_D06_ENTERPRISE_PHONE: enterprise.phone, NUNYI_D06_ADMIN_PHONE: admin.phone, NUNYI_D06_PASSWORD: password, NUNYI_D06_ENTERPRISE_COMPANY_ID: companyId, NUNYI_D06_CANDIDATE_USER_ID: candidateUserId, NUNYI_D06_JOB_ID: jobId }));
  } finally { await app.close(); }
}

void main().catch((error) => { console.error(error); process.exitCode = 1; });
