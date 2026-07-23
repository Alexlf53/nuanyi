import { Prisma, PrismaClient } from '@prisma/client';
import { EnterprisePermissionCode } from '@nuanyi/shared-kernel';

import { createPasswordHash } from '../src/modules/foundation/auth/auth.repository';

const COMPANY_ID = 'local-enterprise-talent-runtime-company';
const ACCOUNT_KEY = 'local-enterprise-talent-runtime-admin';
const CANDIDATE_ID = 'local-enterprise-talent-runtime-candidate';
const JOB_ID = 'local-enterprise-talent-runtime-job';
const ROLE_ID = 'enterprise:enterprise_admin';
const PHONE = '13812345678';
const PASSWORD = '123456';

class SeedCommandError extends Error {}

type SeedPersistenceStage =
  | 'initializing'
  | 'ensuring_permissions'
  | 'ensuring_role'
  | 'ensuring_role_permissions'
  | 'ensuring_account'
  | 'ensuring_role_binding'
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
    const phoneOwner = await prisma.authAccount.findFirst({
      where: { surface: 'enterprise', phone: PHONE },
      select: { accountKey: true },
    });
    if (phoneOwner && phoneOwner.accountKey !== ACCOUNT_KEY) {
      throw new SeedCommandError('enterprise talent runtime phone is already owned by another account');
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
    stage = 'ensuring_job';
    await upsertPublishedJob(prisma, jobData(now, account.id));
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
    description: '仅用于本地企业按职位人才搜索和待定验收。',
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

async function upsertPublishedJob(
  prisma: PrismaClient,
  job: ReturnType<typeof jobData>,
): Promise<void> {
  await prisma.$executeRaw(Prisma.sql`
    INSERT INTO jobs (
      "id", "jobGroupId", "companyId", "companyName", "publisherAccountId", "title",
      "standardJobCode", "standardJobName", "salaryMode", "salaryMin", "salaryMax",
      "salaryMonths", "headcount", "experienceRequirement", "educationRequirement", "tags",
      "accessibilityTags", "benefits", "description", "province", "city", "district", "address",
      "latitude", "longitude", "coordinateSystem", "status", "rejectReason", "submittedAt",
      "reviewedAt", "publishedAt", "offlineAt", "currentAuditTaskId", "latestUpdatedAt", "updatedAt"
    ) VALUES (
      ${job.id}, ${job.jobGroupId}, ${job.companyId}, ${job.companyName}, ${job.publisherAccountId}, ${job.title},
      ${job.standardJobCode}, ${job.standardJobName}, ${job.salaryMode}, ${job.salaryMin}, ${job.salaryMax},
      ${job.salaryMonths}, ${job.headcount}, ${job.experienceRequirement}, ${job.educationRequirement},
      ${JSON.stringify(job.tags)}::jsonb, ${JSON.stringify(job.accessibilityTags)}::jsonb,
      ${JSON.stringify(job.benefits)}::jsonb, ${job.description}, ${job.province}, ${job.city}, ${job.district},
      ${job.address}, ${job.latitude}, ${job.longitude}, ${job.coordinateSystem}, ${job.status},
      ${job.rejectReason}, ${job.submittedAt}, ${job.reviewedAt}, ${job.publishedAt}, ${job.offlineAt},
      ${job.currentAuditTaskId}, ${job.latestUpdatedAt}, ${job.updatedAt}
    ) ON CONFLICT ("id") DO UPDATE SET
      "jobGroupId" = EXCLUDED."jobGroupId",
      "companyId" = EXCLUDED."companyId",
      "companyName" = EXCLUDED."companyName",
      "publisherAccountId" = EXCLUDED."publisherAccountId",
      "title" = EXCLUDED."title",
      "standardJobCode" = EXCLUDED."standardJobCode",
      "standardJobName" = EXCLUDED."standardJobName",
      "salaryMode" = EXCLUDED."salaryMode",
      "salaryMin" = EXCLUDED."salaryMin",
      "salaryMax" = EXCLUDED."salaryMax",
      "salaryMonths" = EXCLUDED."salaryMonths",
      "headcount" = EXCLUDED."headcount",
      "experienceRequirement" = EXCLUDED."experienceRequirement",
      "educationRequirement" = EXCLUDED."educationRequirement",
      "tags" = EXCLUDED."tags",
      "accessibilityTags" = EXCLUDED."accessibilityTags",
      "benefits" = EXCLUDED."benefits",
      "description" = EXCLUDED."description",
      "province" = EXCLUDED."province",
      "city" = EXCLUDED."city",
      "district" = EXCLUDED."district",
      "address" = EXCLUDED."address",
      "latitude" = EXCLUDED."latitude",
      "longitude" = EXCLUDED."longitude",
      "coordinateSystem" = EXCLUDED."coordinateSystem",
      "status" = EXCLUDED."status",
      "rejectReason" = EXCLUDED."rejectReason",
      "submittedAt" = EXCLUDED."submittedAt",
      "reviewedAt" = EXCLUDED."reviewedAt",
      "publishedAt" = EXCLUDED."publishedAt",
      "offlineAt" = EXCLUDED."offlineAt",
      "currentAuditTaskId" = EXCLUDED."currentAuditTaskId",
      "latestUpdatedAt" = EXCLUDED."latestUpdatedAt",
      "updatedAt" = EXCLUDED."updatedAt"
  `);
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
