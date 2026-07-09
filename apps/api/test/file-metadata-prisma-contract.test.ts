import assert from 'node:assert/strict';
import { CompanyOnboardingDomainService } from '../src/modules/domain/company-onboarding/company-onboarding.domain-service';
import {
  CompanyIndustry,
  CompanyNature,
} from '../src/modules/domain/company-onboarding/company-onboarding.contracts';
import { CompanyOnboardingRepository } from '../src/modules/domain/company-onboarding/company-onboarding.repository';
import { CompanyOnboardingPrismaRepository } from '../src/modules/domain/company-onboarding/company-onboarding.prisma-repository';
import { toFileCreateData } from '../src/modules/foundation/files/file-metadata.prisma-write-data';

function runFileCreateDataContract() {
  const license = toFileCreateData({
    id: 'file-license-1',
    fileName: 'business-license.pdf',
    mimeType: 'application/pdf',
    fileSize: 2048,
    publicUrl: '/materials/dev/company-1/business-license.pdf',
    ownerType: 'company',
    ownerId: 'company-1',
    purpose: 'business_license',
  });

  assert.deepEqual(license, {
    id: 'file-license-1',
    fileName: 'business-license.pdf',
    mimeType: 'application/pdf',
    fileSize: 2048,
    publicUrl: '/materials/dev/company-1/business-license.pdf',
    ownerType: 'company',
    ownerId: 'company-1',
    purpose: 'business_license',
  });
}

async function runCompanyOnboardingPrismaContract() {
  const operations: Array<{ delegate: string; args: Record<string, unknown> }> = [];
  const prisma = {
    companyOnboardingAuditTask: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'companyOnboardingAuditTask.create', args });
        return args.data;
      },
      findFirst: async () => null,
      findUnique: async () => null,
      findMany: async () => [],
      update: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'companyOnboardingAuditTask.update', args });
        return args.data;
      },
    },
    file: {
      upsert: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'file.upsert', args });
        return args.create;
      },
    },
    companyOnboardingAuditHistory: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'companyOnboardingAuditHistory.create', args });
        return args.data;
      },
    },
    companyOnboardingOperationLog: {
      create: async (args: Record<string, unknown>) => {
        operations.push({ delegate: 'companyOnboardingOperationLog.create', args });
        return args.data;
      },
    },
    $transaction: async (callback: (tx: typeof prisma) => Promise<unknown>) => callback(prisma),
  };

  const repository = new CompanyOnboardingPrismaRepository(prisma as never);
  const service = new CompanyOnboardingDomainService(repository as unknown as CompanyOnboardingRepository);

  await service.submit(
    {
      companyId: 'company-1',
      adminMobile: '13800138000',
      companyName: '暖益科技',
      companyShortName: '暖益',
      unifiedSocialCreditCode: '91330100A04FILE001',
      legalPersonName: '梁启明',
      companyNature: '民营企业' satisfies CompanyNature,
      industry: '互联网/软件/信息技术' satisfies CompanyIndustry,
      registeredAddress: '杭州市西湖区暖益路 1 号',
      accessibilityTags: ['可远程'],
      recruitmentContactName: '企业管理员',
      recruitmentContactMobile: '13800138001',
      businessLicenseFile: {
        fileId: 'file-license-1',
        fileName: 'business-license.pdf',
        fileUrl: '/materials/dev/company-1/business-license.pdf',
        mimeType: 'application/pdf',
      },
      logoFile: {
        fileId: 'file-logo-1',
        fileName: 'company-logo.png',
        fileUrl: '/materials/dev/company-1/company-logo.png',
        mimeType: 'image/png',
      },
    },
    {
      enableThirdPartyVerification: false,
      enablePlatformAudit: true,
    },
  );

  const fileUpserts = operations.filter((entry) => entry.delegate === 'file.upsert');
  assert.equal(fileUpserts.length, 2);
  assert.equal(fileUpserts[0]?.args.create?.ownerType, 'company');
  assert.equal(fileUpserts[0]?.args.create?.ownerId, 'company-1');
  assert.equal(fileUpserts[0]?.args.create?.purpose, 'business_license');
  assert.equal(fileUpserts[1]?.args.create?.ownerType, 'company');
  assert.equal(fileUpserts[1]?.args.create?.ownerId, 'company-1');
  assert.equal(fileUpserts[1]?.args.create?.purpose, 'company_logo');
}

async function main() {
  runFileCreateDataContract();
  await runCompanyOnboardingPrismaContract();
}

void main().then(() => {
  console.log('file metadata prisma contract passed');
});
