import assert from 'node:assert/strict';
import { CompanyOnboardingDomainError, CompanyOnboardingErrorCode } from '../src/modules/domain/company-onboarding/company-onboarding.errors';
import { CompanyOnboardingPrismaRepository } from '../src/modules/domain/company-onboarding/company-onboarding.prisma-repository';

const taskRow = {
  id: 'company-onboarding-audit-prisma-1',
  auditType: 'company_onboarding',
  companyId: 'company-1',
  adminMobile: '13800138000',
  companyName: '暖益科技',
  companyShortName: '暖益',
  unifiedSocialCreditCode: '91330100A04FILE001',
  legalPersonName: '梁启明',
  companyNature: '民营企业',
  companySize: '100-500人',
  industry: '互联网/软件/信息技术',
  registeredAddress: '杭州市西湖区暖益路 1 号',
  accessibilityTags: ['可远程'],
  recruitmentContactName: '企业管理员',
  recruitmentContactMobile: '13800138001',
  landlinePhone: null,
  wechatId: null,
  contactEmail: null,
  companyBenefits: ['五险一金'],
  companyIntroduction: '公司介绍',
  mainBusiness: '主营业务',
  talentDevelopment: '人才发展',
  logoFileId: null,
  businessLicenseFileId: 'file-license-2' as string | null,
  authStatus: 'approved',
  status: 'approved',
  rejectReason: null,
  submittedAt: new Date('2026-07-10T10:00:00.000Z'),
  reviewedAt: new Date('2026-07-10T10:10:00.000Z'),
  latestUpdatedAt: new Date('2026-07-10T10:10:00.000Z'),
  uniqueKey: '13800138000|91330100A04FILE001|暖益科技',
  reviewerId: 'admin-1',
};

const files = new Map([
  ['file-logo-1', {
    id: 'file-logo-1',
    fileName: 'company-logo.png',
    mimeType: 'image/png',
    fileSize: 1024,
    publicUrl: '/materials/dev/company-1/company-logo.png',
    ownerType: 'company',
    ownerId: 'company-1',
    purpose: 'company_logo',
    createdAt: new Date('2026-07-10T09:50:00.000Z'),
  }],
  ['file-license-2', {
    id: 'file-license-2',
    fileName: 'business-license-v2.pdf',
    mimeType: 'application/pdf',
    fileSize: 2048,
    publicUrl: '/materials/dev/company-1/business-license-v2.pdf',
    ownerType: 'company',
    ownerId: 'company-1',
    purpose: 'business_license',
    createdAt: new Date('2026-07-10T10:05:00.000Z'),
  }],
]);

const prisma = {
  companyOnboardingAuditTask: {
    create: async () => undefined,
    update: async () => undefined,
    upsert: async () => taskRow,
    findFirst: async () => taskRow,
    findUnique: async () => null,
    findMany: async () => [],
  },
  file: {
    upsert: async () => undefined,
    findUnique: async ({ where }: { where: { id: string } }) => files.get(where.id) ?? null,
    findMany: async () => [],
  },
  companyOnboardingAuditHistory: {
    create: async () => undefined,
  },
  companyOnboardingOperationLog: {
    create: async () => undefined,
  },
  $transaction: async <T>(callback: (tx: typeof prisma) => Promise<T>) => callback(prisma),
};

async function main() {
  const repository = new CompanyOnboardingPrismaRepository(prisma as never);
  const current = await repository.findLatestByCompanyIdWithFiles('company-1');

  assert.equal(current?.company.logoFile, null);
  assert.equal(current?.company.companySize, '100-500人');
  assert.equal(current?.company.businessLicenseFile?.fileId, 'file-license-2');
  assert.equal(current?.company.businessLicenseFile?.fileName, 'business-license-v2.pdf');
  assert.equal(current?.company.businessLicenseFile?.fileUrl, '/materials/dev/company-1/business-license-v2.pdf');
  assert.equal(current?.company.businessLicenseFile?.mimeType, 'application/pdf');
  assert.equal(current?.company.businessLicenseFile?.fileSize, 2048);
  assert.deepEqual(current?.company.companyBenefits, ['五险一金']);
  assert.equal(current?.company.companyIntroduction, '公司介绍');
  assert.equal(current?.company.mainBusiness, '主营业务');
  assert.equal(current?.company.talentDevelopment, '人才发展');
  assert.equal(current?.company.businessLicenseFile?.createdAt, '2026-07-10T10:05:00.000Z');

  const restartedRepository = new CompanyOnboardingPrismaRepository(prisma as never);
  assert.equal(
    (await restartedRepository.findLatestByCompanyIdWithFiles('company-1'))?.company.businessLicenseFile?.fileId,
    'file-license-2',
  );

  taskRow.businessLicenseFileId = null;
  assert.equal(
    (await restartedRepository.findLatestByCompanyIdWithFiles('company-1'))?.company.businessLicenseFile,
    null,
  );
  taskRow.businessLicenseFileId = 'file-license-2';

  files.set('file-license-2', {
    id: 'file-license-2',
    fileName: 'business-license-v2.pdf',
    mimeType: 'application/pdf',
    fileSize: 2048,
    publicUrl: '/materials/dev/company-1/business-license-v2.pdf',
    ownerType: 'company',
    ownerId: 'company-other',
    purpose: 'business_license',
    createdAt: new Date('2026-07-10T10:05:00.000Z'),
  });
  await assert.rejects(
    repository.findLatestByCompanyIdWithFiles('company-1'),
    (error: unknown) => error instanceof CompanyOnboardingDomainError
      && error.code === CompanyOnboardingErrorCode.FileMetadataNotFound,
  );
}

void main().then(() => {
  console.log('company onboarding prisma readback contract passed');
});
