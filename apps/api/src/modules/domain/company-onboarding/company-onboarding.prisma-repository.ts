import {
  CompanyOnboardingAuditHistoryEntry,
  CompanyOnboardingAuditTask,
  CompanyOnboardingAuthStatus,
  CompanyOnboardingOperationLogEntry,
} from './company-onboarding.contracts';
import { CompanyOnboardingRepository } from './company-onboarding.repository';
import { toFileCreateData } from '../../foundation/files/file-metadata.prisma-write-data';

export const COMPANY_ONBOARDING_PRISMA_REPOSITORY = Symbol('COMPANY_ONBOARDING_PRISMA_REPOSITORY');

interface CompanyOnboardingPrismaTransaction {
  companyOnboardingAuditTask: {
    create(args: Record<string, unknown>): Promise<unknown>;
    update(args: Record<string, unknown>): Promise<unknown>;
    findFirst(args: Record<string, unknown>): Promise<Record<string, unknown> | null>;
    findUnique(args: Record<string, unknown>): Promise<Record<string, unknown> | null>;
    findMany(args: Record<string, unknown>): Promise<Array<Record<string, unknown>>>;
  };
  file: {
    upsert(args: Record<string, unknown>): Promise<unknown>;
  };
  companyOnboardingAuditHistory: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
  companyOnboardingOperationLog: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
}

export interface CompanyOnboardingPrismaClient extends CompanyOnboardingPrismaTransaction {
  $transaction<T>(callback: (tx: CompanyOnboardingPrismaTransaction) => Promise<T>): Promise<T>;
}

export class CompanyOnboardingPrismaRepository extends CompanyOnboardingRepository {
  private prismaSequence = 1;

  constructor(private readonly prisma: CompanyOnboardingPrismaClient) {
    super();
  }

  override async savePending(task: Omit<CompanyOnboardingAuditTask, 'auditTaskId'>): Promise<CompanyOnboardingAuditTask> {
    const saved: CompanyOnboardingAuditTask = {
      ...task,
      auditTaskId: `company-onboarding-audit-prisma-${this.prismaSequence}`,
    };
    this.prismaSequence += 1;
    const auditHistory = {
      auditTaskId: saved.auditTaskId,
      uniqueKey: saved.uniqueKey,
      operation: '企业提交审核' as const,
      fromStatus: null,
      toStatus: saved.status,
      operatorId: saved.company.companyId,
      reason: null,
      createdAt: saved.submittedAt,
    } satisfies CompanyOnboardingAuditHistoryEntry;
    const operationLog = {
      auditTaskId: saved.auditTaskId,
      action: 'submit' as const,
      operatorId: saved.company.companyId,
      createdAt: saved.submittedAt,
    } satisfies CompanyOnboardingOperationLogEntry;

    await this.prisma.$transaction(async (tx) => {
      await tx.companyOnboardingAuditTask.create({
        data: {
          id: saved.auditTaskId,
          auditType: saved.auditType,
          companyId: saved.company.companyId,
          adminMobile: saved.company.adminMobile,
          companyName: saved.company.companyName,
          companyShortName: saved.company.companyShortName,
          unifiedSocialCreditCode: saved.company.unifiedSocialCreditCode,
          legalPersonName: saved.company.legalPersonName,
          companyNature: saved.company.companyNature,
          industry: saved.company.industry,
          registeredAddress: saved.company.registeredAddress,
          accessibilityTags: saved.company.accessibilityTags,
          recruitmentContactName: saved.company.recruitmentContactName,
          recruitmentContactMobile: saved.company.recruitmentContactMobile,
          landlinePhone: saved.company.landlinePhone,
          wechatId: saved.company.wechatId,
          contactEmail: saved.company.contactEmail,
          logoFileId: saved.company.logoFile?.fileId ?? null,
          businessLicenseFileId: saved.company.businessLicenseFile.fileId,
          authStatus: saved.authStatus,
          status: saved.status,
          rejectReason: saved.rejectReason,
          submittedAt: new Date(saved.submittedAt),
          reviewedAt: saved.reviewedAt ? new Date(saved.reviewedAt) : null,
          latestUpdatedAt: new Date(saved.latestUpdatedAt),
          uniqueKey: saved.uniqueKey,
          reviewerId: saved.reviewerId,
        },
      });
      await tx.file.upsert({
        where: { id: saved.company.businessLicenseFile.fileId },
        create: toFileCreateData({
          id: saved.company.businessLicenseFile.fileId,
          fileName: saved.company.businessLicenseFile.fileName,
          mimeType: saved.company.businessLicenseFile.mimeType,
          publicUrl: saved.company.businessLicenseFile.fileUrl,
          ownerType: 'company',
          ownerId: saved.company.companyId,
          purpose: 'business_license',
        }),
        update: toFileCreateData({
          id: saved.company.businessLicenseFile.fileId,
          fileName: saved.company.businessLicenseFile.fileName,
          mimeType: saved.company.businessLicenseFile.mimeType,
          publicUrl: saved.company.businessLicenseFile.fileUrl,
          ownerType: 'company',
          ownerId: saved.company.companyId,
          purpose: 'business_license',
        }),
      });
      if (saved.company.logoFile) {
        await tx.file.upsert({
          where: { id: saved.company.logoFile.fileId },
          create: toFileCreateData({
            id: saved.company.logoFile.fileId,
            fileName: saved.company.logoFile.fileName,
            mimeType: saved.company.logoFile.mimeType,
            publicUrl: saved.company.logoFile.fileUrl,
            ownerType: 'company',
            ownerId: saved.company.companyId,
            purpose: 'company_logo',
          }),
          update: toFileCreateData({
            id: saved.company.logoFile.fileId,
            fileName: saved.company.logoFile.fileName,
            mimeType: saved.company.logoFile.mimeType,
            publicUrl: saved.company.logoFile.fileUrl,
            ownerType: 'company',
            ownerId: saved.company.companyId,
            purpose: 'company_logo',
          }),
        });
      }
      await tx.companyOnboardingAuditHistory.create({
        data: {
          auditTaskId: auditHistory.auditTaskId,
          uniqueKey: auditHistory.uniqueKey,
          operation: auditHistory.operation,
          fromStatus: auditHistory.fromStatus,
          toStatus: auditHistory.toStatus,
          operatorId: auditHistory.operatorId,
          reason: auditHistory.reason,
          createdAt: new Date(auditHistory.createdAt),
        },
      });
      await tx.companyOnboardingOperationLog.create({
        data: {
          auditTaskId: operationLog.auditTaskId,
          action: operationLog.action,
          operatorId: operationLog.operatorId,
          createdAt: new Date(operationLog.createdAt),
        },
      });
    });

    this.appendAuditHistory(auditHistory);
    this.appendOperationLog(operationLog);
    await super.saveReview(saved);

    return saved;
  }
}

export function createCompanyOnboardingPrismaRepositoryFromUnknown(
  prisma: unknown,
): CompanyOnboardingPrismaRepository | null {
  const candidate = prisma as Partial<CompanyOnboardingPrismaClient> | undefined;
  if (
    !candidate ||
    typeof candidate.$transaction !== 'function' ||
    !candidate.companyOnboardingAuditTask ||
    typeof candidate.companyOnboardingAuditTask.create !== 'function' ||
    typeof candidate.companyOnboardingAuditTask.findFirst !== 'function' ||
    !candidate.file ||
    typeof candidate.file.upsert !== 'function' ||
    !candidate.companyOnboardingAuditHistory ||
    typeof candidate.companyOnboardingAuditHistory.create !== 'function' ||
    !candidate.companyOnboardingOperationLog ||
    typeof candidate.companyOnboardingOperationLog.create !== 'function'
  ) {
    return null;
  }

  return new CompanyOnboardingPrismaRepository(candidate as CompanyOnboardingPrismaClient);
}
