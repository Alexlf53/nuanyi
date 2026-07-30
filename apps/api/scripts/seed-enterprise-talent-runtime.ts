import { PrismaClient } from '@prisma/client';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';

const COMPANY_ID = 'local-enterprise-talent-runtime-company';
const ACCOUNT_KEY = 'local-enterprise-talent-runtime-admin';
const READONLY_ACCOUNT_KEY = 'local-enterprise-talent-runtime-readonly';
const CANDIDATE_ID = 'local-enterprise-talent-runtime-candidate';
const JOB_ID = 'local-enterprise-talent-runtime-job';
const ROLE_ID = 'enterprise:enterprise_admin';
const READONLY_ROLE_CODE = 'enterprise_talent_runtime_readonly';
const READONLY_ROLE_ID = `enterprise:${READONLY_ROLE_CODE}`;
const PHONE = '13812345678';
const READONLY_PHONE = '13812345679';
const PASSWORD = '123456';
const READONLY_PERMISSION_CODES = [EnterprisePermissionCode.DashboardView];

class SeedCommandError extends Error {}

type SeedPersistenceStage =
  | 'initializing'
  | 'ensuring_permissions'
  | 'ensuring_role'
  | 'ensuring_role_permissions'
  | 'ensuring_account'
  | 'ensuring_role_binding'
  | 'checking_readonly_role_bindings'
  | 'ensuring_readonly_role'
  | 'ensuring_readonly_role_permissions'
  | 'ensuring_readonly_account'
  | 'ensuring_readonly_role_binding'
  | 'ensuring_company_onboarding'
  | 'ensuring_job'
  | 'ensuring_candidate';

class SeedPersistenceError extends Error {
  constructor(stage: SeedPersistenceStage, category: string) {
    super(`enterprise talent runtime seed failed during ${stage} (${category})`);
  }
}

function assertLocalDevelopmentSeedAllowed(): void {
  if (process.env.NODE_ENV === 'production') {
    throw new SeedCommandError('enterprise talent runtime seed is disabled in production');
  }
  if (process.env.NUNYI_LOCAL_DEV_SEED !== '1') {
    throw new SeedCommandError('NUNYI_LOCAL_DEV_SEED=1 is required for enterprise talent runtime seed');
  }
}

function requireDatabaseUrl(): string {
  const databaseUrl = process.env.DATABASE_URL?.trim();
  if (!databaseUrl) {
    throw new SeedCommandError('DATABASE_URL is required for enterprise talent runtime seed');
  }
  return databaseUrl;
}

async function main() {
  assertLocalDevelopmentSeedAllowed();
  const prisma = new PrismaClient({ datasources: { db: { url: requireDatabaseUrl() } } });
  const password = createPasswordHash(PASSWORD);
  const now = new Date();
  let stage: SeedPersistenceStage = 'initializing';

  try {
    for (const [phone, accountKey] of [[PHONE, ACCOUNT_KEY], [READONLY_PHONE, READONLY_ACCOUNT_KEY]]) {
      const phoneOwner = await prisma.authAccount.findFirst({
        where: { surface: 'enterprise', phone },
        select: { accountKey: true },
      });
      if (phoneOwner && phoneOwner.accountKey !== accountKey) {
        throw new SeedCommandError('enterprise talent runtime phone is already owned by another account');
      }
    }

    stage = 'ensuring_permissions';
    for (const code of Object.values(EnterprisePermissionCode)) {
      await prisma.rbacPermission.upsert({
        where: { code },
        create: {
          code,
          surface: 'enterprise',
          name: code,
          type: 'button',
          description: '本地企业人才运行验收权限',
        },
        update: {},
      });
    }
    stage = 'ensuring_role';
    const role = await prisma.rbacRole.upsert({
      where: { surface_code: { surface: 'enterprise', code: 'enterprise_admin' } },
      create: { id: ROLE_ID, surface: 'enterprise', code: 'enterprise_admin', name: '企业管理员' },
      update: {},
    });
    stage = 'ensuring_role_permissions';
    for (const permissionCode of Object.values(EnterprisePermissionCode)) {
      await prisma.rbacRolePermission.upsert({
        where: { roleId_permissionCode: { roleId: role.id, permissionCode } },
        create: { roleId: role.id, permissionCode },
        update: {},
      });
    }

    stage = 'ensuring_account';
    const account = await prisma.authAccount.upsert({
      where: { accountKey: ACCOUNT_KEY },
      create: {
        surface: 'enterprise',
        accountKey: ACCOUNT_KEY,
        phone: PHONE,
        passwordHash: password.passwordHash,
        passwordSalt: password.passwordSalt,
        status: 'active',
        mustChangePassword: false,
        companyId: COMPANY_ID,
        displayName: '本地企业人才演示账号',
      },
      update: {
        phone: PHONE,
        passwordHash: password.passwordHash,
        passwordSalt: password.passwordSalt,
        status: 'active',
        mustChangePassword: false,
        companyId: COMPANY_ID,
        displayName: '本地企业人才演示账号',
      },
    });
    stage = 'ensuring_role_binding';
    await prisma.rbacAccountRole.upsert({
      where: { accountId_roleId: { accountId: account.id, roleId: role.id } },
      create: { accountId: account.id, roleId: role.id },
      update: {},
    });
    stage = 'ensuring_company_onboarding';
    await prisma.companyOnboardingAuditTask.upsert({
      where: { companyId: COMPANY_ID },
      create: companyOnboardingData(now),
      update: companyOnboardingData(now),
    });
    stage = 'checking_readonly_role_bindings';
    const existingReadonlyAccount = await prisma.authAccount.findUnique({
      where: { accountKey: READONLY_ACCOUNT_KEY },
      select: { id: true },
    });
    const existingReadonlyRole = await prisma.rbacRole.findUnique({
      where: { surface_code: { surface: 'enterprise', code: READONLY_ROLE_CODE } },
      select: { id: true },
    });
    if (existingReadonlyRole) {
      const otherRoleBindings = await prisma.rbacAccountRole.count({
        where: {
          roleId: existingReadonlyRole.id,
          accountId: existingReadonlyAccount ? { not: existingReadonlyAccount.id } : undefined,
        },
      });
      if (otherRoleBindings > 0) {
        throw new SeedCommandError('enterprise talent runtime readonly role is already bound to another account');
      }
    }
    stage = 'ensuring_readonly_account';
    const readonlyAccount = await prisma.authAccount.upsert({
      where: { accountKey: READONLY_ACCOUNT_KEY },
      create: {
        surface: 'enterprise',
        accountKey: READONLY_ACCOUNT_KEY,
        phone: READONLY_PHONE,
        passwordHash: password.passwordHash,
        passwordSalt: password.passwordSalt,
        status: 'active',
        mustChangePassword: false,
        companyId: COMPANY_ID,
        displayName: '本地人才搜索受限账号',
      },
      update: {
        phone: READONLY_PHONE,
        passwordHash: password.passwordHash,
        passwordSalt: password.passwordSalt,
        status: 'active',
        mustChangePassword: false,
        companyId: COMPANY_ID,
        displayName: '本地人才搜索受限账号',
      },
    });
    stage = 'ensuring_readonly_role';
    const readonlyRole = await prisma.rbacRole.upsert({
      where: { surface_code: { surface: 'enterprise', code: READONLY_ROLE_CODE } },
      create: { id: READONLY_ROLE_ID, surface: 'enterprise', code: READONLY_ROLE_CODE, name: '本地人才搜索受限账号' },
      update: { companyId: null, statusLabel: '启用' },
    });
    stage = 'ensuring_readonly_role_permissions';
    await prisma.rbacRolePermission.deleteMany({
      where: { roleId: readonlyRole.id, permissionCode: { notIn: READONLY_PERMISSION_CODES } },
    });
    for (const permissionCode of READONLY_PERMISSION_CODES) {
      await prisma.rbacRolePermission.upsert({
        where: { roleId_permissionCode: { roleId: readonlyRole.id, permissionCode } },
        create: { roleId: readonlyRole.id, permissionCode },
        update: {},
      });
    }
    stage = 'ensuring_readonly_role_binding';
    await prisma.rbacAccountRole.deleteMany({
      where: { accountId: readonlyAccount.id, roleId: { not: readonlyRole.id } },
    });
    await prisma.rbacAccountRole.upsert({
      where: { accountId_roleId: { accountId: readonlyAccount.id, roleId: readonlyRole.id } },
      create: { accountId: readonlyAccount.id, roleId: readonlyRole.id },
      update: {},
    });
    stage = 'ensuring_job';
    const job = jobData(now, account.id);
    await prisma.job.upsert({
      where: { id: JOB_ID },
      create: job,
      update: job,
    });
    stage = 'ensuring_candidate';
    await prisma.candidateProfile.upsert({
      where: { userId: CANDIDATE_ID },
      create: { userId: CANDIDATE_ID, resume: candidateResume(now) },
      update: { resume: candidateResume(now) },
    });
  } catch (error) {
    if (error instanceof SeedCommandError) {
      throw error;
    }
    throw new SeedPersistenceError(stage, errorCategory(error));
  } finally {
    await prisma.$disconnect();
  }

  console.log('enterprise talent runtime seed completed');
}

function companyOnboardingData(now: Date) {
  return {
    id: 'local-enterprise-talent-runtime-onboarding',
    auditType: 'company_onboarding',
    companyId: COMPANY_ID,
    adminMobile: PHONE,
    companyName: '本地人才演示企业',
    companyShortName: null,
    unifiedSocialCreditCode: '91330100LOCAL300100',
    legalPersonName: '本地演示负责人',
    companyNature: '民营企业',
    companySize: '20-99人',
    industry: '互联网/软件/信息技术',
    registeredAddress: '杭州市西湖区暖益路 3001 号',
    accessibilityTags: [],
    recruitmentContactName: '本地演示招聘负责人',
    recruitmentContactMobile: PHONE,
    companyBenefits: [],
    authStatus: 'approved',
    status: 'approved',
    rejectReason: null,
    submittedAt: now,
    reviewedAt: now,
    latestUpdatedAt: now,
    uniqueKey: 'local-enterprise-talent-runtime-onboarding',
    reviewerId: 'local-enterprise-talent-runtime-reviewer',
  };
}

function errorCategory(error: unknown): string {
  if (!error || typeof error !== 'object') {
    return 'unexpected';
  }
  const candidate = error as { code?: unknown; meta?: { code?: unknown } };
  const code = String(candidate.meta?.code ?? candidate.code);
  return /^[A-Z]\d{4}$/.test(code) || /^\d{5}$/.test(code) ? `code-${code}` : 'unexpected';
}

function jobData(now: Date, accountId: string) {
  return {
    id: JOB_ID,
    jobGroupId: 'local-enterprise-talent-runtime-job-group',
    companyId: COMPANY_ID,
    companyName: '本地人才演示企业',
    publisherAccountId: accountId,
    title: '售后客服专员（本地人才演示）',
    standardJobCode: 'OCC-CS-001',
    standardJobName: '售后客服专员',
    salaryMode: 'range',
    salaryMin: 5000,
    salaryMax: 8000,
    salaryMonths: 12,
    headcount: 1,
    experienceRequirement: '不限',
    educationRequirement: '不限',
    tags: ['本地演示'],
    accessibilityTags: ['无障碍办公'],
    benefits: [],
    description: '仅用于本地企业按职位人才搜索验收。',
    province: '浙江省',
    city: '杭州市',
    district: '西湖区',
    address: '暖益路 3001 号',
    latitude: 30.2,
    longitude: 120.1,
    coordinateSystem: 'BD-09',
    status: 'published',
    rejectReason: null,
    submittedAt: now,
    reviewedAt: now,
    publishedAt: now,
    offlineAt: null,
    currentAuditTaskId: null,
    latestUpdatedAt: now,
    updatedAt: now,
  };
}

function candidateResume(now: Date) {
  return {
    resumeId: 'local-enterprise-talent-runtime-resume',
    userId: CANDIDATE_ID,
    basicInfo: {
      name: '本地人才演示候选人',
      mobile: '13900003001',
      highestEducation: '大专',
      workYears: '1-3年',
    },
    jobExpectations: [{
      expectationId: 'local-enterprise-talent-runtime-expectation',
      title: '售后客服专员',
      standardJobCode: 'OCC-CS-001',
      cities: ['杭州市'],
    }],
    experienceSummary: { educationExperiences: [], workExperiences: [], skills: ['客户服务'] },
    disabilityInfo: {},
    accessibilityTags: [],
    attachments: [],
    completenessScore: 100,
    missingRequiredFields: [],
    updatedAt: now.toISOString(),
  };
}

void main().catch((error) => {
  console.error(error instanceof SeedCommandError
    ? error.message
    : error instanceof SeedPersistenceError
      ? error.message
      : 'enterprise talent runtime seed failed; verify local database availability and seed prerequisites');
  process.exitCode = 1;
});
