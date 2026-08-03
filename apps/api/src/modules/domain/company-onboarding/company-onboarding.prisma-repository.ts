import { randomUUID } from 'node:crypto';
import {
  CompanyOnboardingAuditHistoryEntry,
  CompanyOnboardingAdminListQuery,
  CompanyOnboardingAdminListResult,
  CompanyOnboardingAuditTask,
  CompanyOnboardingAuthStatus,
  FileAssetDto,
  CompanyOnboardingOperationLogEntry,
} from './company-onboarding.contracts';
import { CompanyOnboardingDomainError, CompanyOnboardingErrorCode } from './company-onboarding.errors';
import { CompanyOnboardingRepository } from './company-onboarding.repository';
import { toFileCreateData } from '../../foundation/files/file-metadata.prisma-write-data';

export const COMPANY_ONBOARDING_PRISMA_REPOSITORY = Symbol('COMPANY_ONBOARDING_PRISMA_REPOSITORY');

interface CompanyOnboardingPrismaTransaction {
  companyOnboardingAuditTask: {
    create(args: Record<string, unknown>): Promise<unknown>;
    update(args: Record<string, unknown>): Promise<unknown>;
    upsert(args: Record<string, unknown>): Promise<Record<string, unknown>>;
    findFirst(args: Record<string, unknown>): Promise<Record<string, unknown> | null>;
    findUnique(args: Record<string, unknown>): Promise<Record<string, unknown> | null>;
    findMany(args: Record<string, unknown>): Promise<Array<Record<string, unknown>>>;
    count(args: Record<string, unknown>): Promise<number>;
    groupBy(args: Record<string, unknown>): Promise<Array<{ status: string; _count: { _all: number } }>>;
  };
  file: {
    upsert(args: Record<string, unknown>): Promise<unknown>;
    findUnique(args: Record<string, unknown>): Promise<PrismaFileRow | null>;
    findMany(args: Record<string, unknown>): Promise<PrismaFileRow[]>;
  };
  materialThumbnail: {
    findMany(args: Record<string, unknown>): Promise<PrismaMaterialThumbnailRow[]>;
  };
  companyOnboardingAuditHistory: {
    create(args: Record<string, unknown>): Promise<unknown>;
    findMany(args: Record<string, unknown>): Promise<Array<PrismaCompanyOnboardingAuditHistoryRow>>;
    count(args: Record<string, unknown>): Promise<number>;
    groupBy(args: Record<string, unknown>): Promise<Array<PrismaAuditTaskCountRow>>;
  };
  companyOnboardingOperationLog: {
    create(args: Record<string, unknown>): Promise<unknown>;
    count(args: Record<string, unknown>): Promise<number>;
    groupBy(args: Record<string, unknown>): Promise<Array<PrismaAuditTaskCountRow>>;
  };
  companyMemberProfile: {
    upsert(args: Record<string, unknown>): Promise<unknown>;
  };
}

interface PrismaCompanyOnboardingAuditTaskRow {
  id: string;
  auditType: string;
  companyId: string;
  adminMobile: string;
  companyName: string;
  companyShortName: string | null;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: string;
  companySize: string | null;
  industry: string;
  registeredAddress: string;
  accessibilityTags: string[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone: string | null;
  wechatId: string | null;
  contactEmail: string | null;
  companyBenefits: string[];
  companyIntroduction: string | null;
  mainBusiness: string | null;
  talentDevelopment: string | null;
  logoFileId: string | null;
  businessLicenseFileId: string | null;
  authStatus: string;
  status: string;
  rejectReason: string | null;
  submittedAt: Date;
  reviewedAt: Date | null;
  latestUpdatedAt: Date;
  uniqueKey: string;
  reviewerId: string | null;
}

interface PrismaFileRow {
  id: string;
  fileName: string;
  mimeType: string | null;
  fileSize: number | null;
  publicUrl: string;
  ownerType: string;
  ownerId: string;
  purpose: string;
  createdAt: Date;
}

interface PrismaMaterialThumbnailRow {
  fileId: string;
  width: number;
}

interface PrismaCompanyOnboardingAuditHistoryRow {
  auditTaskId: string;
  uniqueKey: string;
  operation: string;
  fromStatus: string | null;
  toStatus: string;
  operatorId: string | null;
  reason: string | null;
  createdAt: Date;
}

interface PrismaAuditTaskCountRow {
  auditTaskId: string;
  _count: { _all: number };
}

export interface CompanyOnboardingPrismaClient extends CompanyOnboardingPrismaTransaction {
  $transaction<T>(callback: (tx: CompanyOnboardingPrismaTransaction) => Promise<T>): Promise<T>;
}

export class CompanyOnboardingPrismaRepository extends CompanyOnboardingRepository {
  constructor(private readonly prisma: CompanyOnboardingPrismaClient) {
    super();
  }

  async countByStatusRuntime(status: CompanyOnboardingAuthStatus): Promise<number> {
    return this.prisma.companyOnboardingAuditTask.count({ where: { status } });
  }

  override async listForAdmin(query: CompanyOnboardingAdminListQuery): Promise<CompanyOnboardingAdminListResult> {
    const baseWhere = createAdminListWhere({ ...query, status: undefined });
    const where = createAdminListWhere(query);
    const [rows, totalItems, statusRows] = await Promise.all([
      this.prisma.companyOnboardingAuditTask.findMany({
        where,
        orderBy: [{ latestUpdatedAt: 'desc' }, { id: 'desc' }],
        skip: (query.page - 1) * query.pageSize,
        take: query.pageSize,
      }),
      this.prisma.companyOnboardingAuditTask.count({ where }),
      this.prisma.companyOnboardingAuditTask.groupBy({
        by: ['status'],
        where: baseWhere,
        _count: { _all: true },
      }),
    ]);

    const taskRows = rows as unknown as PrismaCompanyOnboardingAuditTaskRow[];
    const logoFileIds = taskRows.flatMap((task) => task.logoFileId ? [task.logoFileId] : []);
    const logoFiles = logoFileIds.length > 0
      ? await this.prisma.file.findMany({ where: { id: { in: logoFileIds } } })
      : [];
    const logoFileById = new Map(logoFiles.map((file) => [file.id, file]));
    const logoThumbnails = logoFileIds.length > 0
      ? await this.prisma.materialThumbnail.findMany({ where: { fileId: { in: logoFileIds }, width: { in: [128, 256] } }, select: { fileId: true, width: true } })
      : [];
    const logoThumbnailWidthsByFileId = toThumbnailWidthsByFileId(logoThumbnails);
    const tasks = taskRows.map((row) => {
      const task = this.toTaskWithoutFiles(row);
      return {
        ...task,
        company: {
          ...task.company,
          logoFile: row.logoFileId
            ? this.toCompanyFileAsset(logoFileById.get(row.logoFileId) ?? null, row.companyId, 'company_logo', logoThumbnailWidthsByFileId.get(row.logoFileId))
            : null,
        },
      };
    });
    const taskIds = tasks.map((task) => task.auditTaskId);
    const [auditHistoryCounts, operationLogCounts] = await Promise.all([
      this.prisma.companyOnboardingAuditHistory.groupBy({
        by: ['auditTaskId'],
        where: { auditTaskId: { in: taskIds } },
        _count: { _all: true },
      }),
      this.prisma.companyOnboardingOperationLog.groupBy({
        by: ['auditTaskId'],
        where: { auditTaskId: { in: taskIds } },
        _count: { _all: true },
      }),
    ]);
    const auditHistoryCountByTaskId = toCountByAuditTaskId(auditHistoryCounts);
    const operationLogCountByTaskId = toCountByAuditTaskId(operationLogCounts);

    return {
      items: tasks.map((task) => ({
        task,
        auditHistoryCount: auditHistoryCountByTaskId.get(task.auditTaskId) ?? 0,
        operationLogCount: operationLogCountByTaskId.get(task.auditTaskId) ?? 0,
      })),
      totalItems,
      statusCounts: toStatusCounts(statusRows),
    };
  }

  override async savePending(task: Omit<CompanyOnboardingAuditTask, 'auditTaskId'>): Promise<CompanyOnboardingAuditTask> {
    const nextTaskId = `company-onboarding-audit-${randomUUID()}`;
    const result = await this.prisma.$transaction(async (tx) => {
      const previous = await tx.companyOnboardingAuditTask.findUnique({
        where: { companyId: task.company.companyId },
        select: { id: true, status: true },
      });
      const row = await tx.companyOnboardingAuditTask.upsert({
        where: { companyId: task.company.companyId },
        create: { id: nextTaskId, ...toAuditTaskWriteData(task) },
        update: toAuditTaskWriteData(task),
      });
      const saved: CompanyOnboardingAuditTask = {
        ...task,
        auditTaskId: row.id as string,
      };
      const auditHistory = {
        auditTaskId: saved.auditTaskId,
        uniqueKey: saved.uniqueKey,
        operation: '企业提交审核' as const,
        fromStatus: (previous?.status as CompanyOnboardingAuthStatus | undefined) ?? null,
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
      if (saved.company.businessLicenseFile) {
        await tx.file.upsert({
          where: { id: saved.company.businessLicenseFile.fileId },
          create: toFileCreateData({
            id: saved.company.businessLicenseFile.fileId,
            fileName: saved.company.businessLicenseFile.fileName,
            mimeType: saved.company.businessLicenseFile.mimeType,
            fileSize: saved.company.businessLicenseFile.fileSize,
            publicUrl: saved.company.businessLicenseFile.fileUrl,
            ownerType: 'company',
            ownerId: saved.company.companyId,
            purpose: 'business_license',
          }),
          update: toExistingFileWriteData({
            id: saved.company.businessLicenseFile.fileId,
            fileName: saved.company.businessLicenseFile.fileName,
            mimeType: saved.company.businessLicenseFile.mimeType,
            fileSize: saved.company.businessLicenseFile.fileSize,
            publicUrl: saved.company.businessLicenseFile.fileUrl,
            ownerType: 'company',
            ownerId: saved.company.companyId,
            purpose: 'business_license',
          }),
        });
      }
      if (saved.company.logoFile) {
        await tx.file.upsert({
          where: { id: saved.company.logoFile.fileId },
          create: toFileCreateData({
            id: saved.company.logoFile.fileId,
            fileName: saved.company.logoFile.fileName,
            mimeType: saved.company.logoFile.mimeType,
            fileSize: saved.company.logoFile.fileSize,
            publicUrl: saved.company.logoFile.fileUrl,
            ownerType: 'company',
            ownerId: saved.company.companyId,
            purpose: 'company_logo',
          }),
          update: toExistingFileWriteData({
            id: saved.company.logoFile.fileId,
            fileName: saved.company.logoFile.fileName,
            mimeType: saved.company.logoFile.mimeType,
            fileSize: saved.company.logoFile.fileSize,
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
      if (saved.status === 'approved') {
        await this.upsertDefaultMemberProfile(tx, saved.company.companyId, saved.latestUpdatedAt);
      }
      return { saved, auditHistory, operationLog };
    });

    this.appendAuditHistory(result.auditHistory);
    this.appendOperationLog(result.operationLog);
    await super.saveReview(result.saved);

    return result.saved;
  }

  override async saveReview(task: CompanyOnboardingAuditTask): Promise<CompanyOnboardingAuditTask> {
    await this.prisma.$transaction(async (tx) => {
      await tx.companyOnboardingAuditTask.update({
        where: { id: task.auditTaskId },
        data: {
          authStatus: task.authStatus,
          status: task.status,
          rejectReason: task.rejectReason,
          reviewedAt: task.reviewedAt ? new Date(task.reviewedAt) : null,
          latestUpdatedAt: new Date(task.latestUpdatedAt),
          reviewerId: task.reviewerId,
        },
      });
      if (task.status === 'approved') {
        await this.upsertDefaultMemberProfile(tx, task.company.companyId, task.latestUpdatedAt);
      }
    });

    return super.saveReview(task);
  }

  override async findByIdRuntime(auditTaskId: string): Promise<CompanyOnboardingAuditTask | null> {
    const task = await this.prisma.companyOnboardingAuditTask.findUnique({
      where: { id: auditTaskId },
    }) as PrismaCompanyOnboardingAuditTaskRow | null;
    return task ? this.toTaskWithFiles(task) : null;
  }

  override async findLatestByUniqueKeyRuntime(uniqueKey: string): Promise<CompanyOnboardingAuditTask | null> {
    const task = await this.prisma.companyOnboardingAuditTask.findFirst({
      where: { uniqueKey },
      orderBy: { latestUpdatedAt: 'desc' },
    }) as PrismaCompanyOnboardingAuditTaskRow | null;
    return task ? this.toTaskWithoutFiles(task) : null;
  }

  override async getAuditTaskCountsRuntime(auditTaskId: string) {
    const [auditHistoryCount, operationLogCount] = await Promise.all([
      this.prisma.companyOnboardingAuditHistory.count({ where: { auditTaskId } }),
      this.prisma.companyOnboardingOperationLog.count({ where: { auditTaskId } }),
    ]);
    return { auditHistoryCount, operationLogCount };
  }

  override async listAuditHistoryByUniqueKeyRuntime(uniqueKey: string): Promise<CompanyOnboardingAuditHistoryEntry[]> {
    const rows = await this.prisma.companyOnboardingAuditHistory.findMany({
      where: { uniqueKey },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map((row) => ({
      auditTaskId: row.auditTaskId,
      uniqueKey: row.uniqueKey,
      operation: row.operation as CompanyOnboardingAuditHistoryEntry['operation'],
      fromStatus: row.fromStatus as CompanyOnboardingAuthStatus | null,
      toStatus: row.toStatus as CompanyOnboardingAuthStatus,
      operatorId: row.operatorId,
      reason: row.reason,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  override async listAuditHistoryByAuditTaskIdRuntime(auditTaskId: string): Promise<CompanyOnboardingAuditHistoryEntry[]> {
    const rows = await this.prisma.companyOnboardingAuditHistory.findMany({
      where: { auditTaskId },
      orderBy: [{ createdAt: 'asc' }, { id: 'asc' }],
    });
    return rows.map((row) => ({
      auditTaskId: row.auditTaskId,
      uniqueKey: row.uniqueKey,
      operation: row.operation as CompanyOnboardingAuditHistoryEntry['operation'],
      fromStatus: row.fromStatus as CompanyOnboardingAuthStatus | null,
      toStatus: row.toStatus as CompanyOnboardingAuthStatus,
      operatorId: row.operatorId,
      reason: row.reason,
      createdAt: row.createdAt.toISOString(),
    }));
  }

  override async saveReviewRuntime(
    task: CompanyOnboardingAuditTask,
    auditHistory: CompanyOnboardingAuditHistoryEntry,
    operationLog: CompanyOnboardingOperationLogEntry,
  ): Promise<CompanyOnboardingAuditTask> {
    await this.prisma.$transaction(async (tx) => {
      await tx.companyOnboardingAuditTask.update({
        where: { id: task.auditTaskId },
        data: {
          authStatus: task.authStatus,
          status: task.status,
          rejectReason: task.rejectReason,
          reviewedAt: task.reviewedAt ? new Date(task.reviewedAt) : null,
          latestUpdatedAt: new Date(task.latestUpdatedAt),
          reviewerId: task.reviewerId,
        },
      });
      if (task.status === 'approved') {
        await this.upsertDefaultMemberProfile(tx, task.company.companyId, task.latestUpdatedAt);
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
    return super.saveReview(task);
  }

  private async upsertDefaultMemberProfile(
    tx: CompanyOnboardingPrismaTransaction,
    companyId: string,
    tierUpdatedAt: string,
  ): Promise<void> {
    await tx.companyMemberProfile.upsert({
      where: { companyId },
      create: { companyId, tierCode: 'normal', tierUpdatedAt: new Date(tierUpdatedAt) },
      update: {},
    });
  }

  async findLatestByCompanyIdWithFiles(companyId: string): Promise<CompanyOnboardingAuditTask | null> {
    const task = await this.prisma.companyOnboardingAuditTask.findFirst({
      where: { companyId },
      orderBy: { latestUpdatedAt: 'desc' },
    }) as PrismaCompanyOnboardingAuditTaskRow | null;
    if (!task) return null;

    return this.toTaskWithFiles(task);
  }

  private toCompanyFileAsset(
    file: PrismaFileRow | null,
    companyId: string,
    purpose: 'business_license' | 'company_logo',
    thumbnailWidths: Set<number> = new Set(),
  ): FileAssetDto {
    if (!file || file.ownerType !== 'company' || file.ownerId !== companyId || file.purpose !== purpose) {
      throw new CompanyOnboardingDomainError(
        CompanyOnboardingErrorCode.FileMetadataNotFound,
        '企业资料关联文件不存在',
      );
    }
    return {
      fileId: file.id,
      fileName: file.fileName,
      fileUrl: `/api/v1/materials/${encodeURIComponent(file.id)}/company`,
      mimeType: file.mimeType ?? undefined,
      fileSize: file.fileSize ?? undefined,
      createdAt: file.createdAt.toISOString(),
      ...(purpose === 'company_logo' && thumbnailWidths.has(128) ? { thumbnail128Url: `/api/v1/materials/${encodeURIComponent(file.id)}/company/thumbnail/128` } : {}),
      ...(purpose === 'company_logo' && thumbnailWidths.has(256) ? { thumbnail256Url: `/api/v1/materials/${encodeURIComponent(file.id)}/company/thumbnail/256` } : {}),
    };
  }

  private toTaskWithoutFiles(task: PrismaCompanyOnboardingAuditTaskRow): CompanyOnboardingAuditTask {
    return {
      auditTaskId: task.id,
      auditType: task.auditType as CompanyOnboardingAuditTask['auditType'],
      company: {
        companyId: task.companyId,
        adminMobile: task.adminMobile,
        companyName: task.companyName,
        companyShortName: task.companyShortName,
        unifiedSocialCreditCode: task.unifiedSocialCreditCode,
        legalPersonName: task.legalPersonName,
        companyNature: task.companyNature as CompanyOnboardingAuditTask['company']['companyNature'],
        companySize: task.companySize as CompanyOnboardingAuditTask['company']['companySize'],
        industry: task.industry as CompanyOnboardingAuditTask['company']['industry'],
        registeredAddress: task.registeredAddress,
        accessibilityTags: task.accessibilityTags as CompanyOnboardingAuditTask['company']['accessibilityTags'],
        recruitmentContactName: task.recruitmentContactName,
        recruitmentContactMobile: task.recruitmentContactMobile,
        landlinePhone: task.landlinePhone,
        wechatId: task.wechatId,
        contactEmail: task.contactEmail,
        companyBenefits: task.companyBenefits,
        companyIntroduction: task.companyIntroduction,
        mainBusiness: task.mainBusiness,
        talentDevelopment: task.talentDevelopment,
        logoFile: null,
        businessLicenseFile: null,
      },
      authStatus: task.authStatus as CompanyOnboardingAuthStatus,
      status: task.status as CompanyOnboardingAuthStatus,
      rejectReason: task.rejectReason,
      submittedAt: task.submittedAt.toISOString(),
      reviewedAt: task.reviewedAt?.toISOString() ?? null,
      latestUpdatedAt: task.latestUpdatedAt.toISOString(),
      uniqueKey: task.uniqueKey,
      reviewerId: task.reviewerId,
    };
  }

  private async toTaskWithFiles(task: PrismaCompanyOnboardingAuditTaskRow): Promise<CompanyOnboardingAuditTask> {
    const [businessLicenseFile, logoFile] = await Promise.all([
      task.businessLicenseFileId
        ? this.prisma.file.findUnique({ where: { id: task.businessLicenseFileId } })
        : null,
      task.logoFileId ? this.prisma.file.findUnique({ where: { id: task.logoFileId } }) : null,
    ]);
    const logoThumbnailRows = task.logoFileId
      ? await this.prisma.materialThumbnail.findMany({ where: { fileId: task.logoFileId, width: { in: [128, 256] } }, select: { fileId: true, width: true } })
      : [];
    const mapped = this.toTaskWithoutFiles(task);
    return {
      ...mapped,
      company: {
        ...mapped.company,
        logoFile: task.logoFileId ? this.toCompanyFileAsset(logoFile, task.companyId, 'company_logo', toThumbnailWidthsByFileId(logoThumbnailRows).get(task.logoFileId)) : null,
        businessLicenseFile: task.businessLicenseFileId
          ? this.toCompanyFileAsset(businessLicenseFile, task.companyId, 'business_license')
          : null,
      },
    };
  }
}

function toThumbnailWidthsByFileId(rows: PrismaMaterialThumbnailRow[]): Map<string, Set<number>> {
  const result = new Map<string, Set<number>>();
  for (const row of rows) {
    const widths = result.get(row.fileId) ?? new Set<number>();
    widths.add(row.width);
    result.set(row.fileId, widths);
  }
  return result;
}

function createAdminListWhere(query: Omit<CompanyOnboardingAdminListQuery, 'page' | 'pageSize'>): Record<string, unknown> {
  const submittedAt = {
    ...(query.submittedAtFrom ? { gte: new Date(query.submittedAtFrom) } : {}),
    ...(query.submittedAtTo ? { lte: new Date(query.submittedAtTo) } : {}),
  };

  return {
    ...(query.status ? { status: query.status } : {}),
    ...(Object.keys(submittedAt).length > 0 ? { submittedAt } : {}),
    ...(query.keyword ? {
      OR: [
        { companyName: { contains: query.keyword, mode: 'insensitive' } },
        { companyShortName: { contains: query.keyword, mode: 'insensitive' } },
        { unifiedSocialCreditCode: { contains: query.keyword, mode: 'insensitive' } },
        { adminMobile: { contains: query.keyword, mode: 'insensitive' } },
        { recruitmentContactName: { contains: query.keyword, mode: 'insensitive' } },
        { recruitmentContactMobile: { contains: query.keyword, mode: 'insensitive' } },
      ],
    } : {}),
  };
}

function toStatusCounts(
  rows: Array<{ status: string; _count: { _all: number } }>,
): Record<CompanyOnboardingAuthStatus, number> {
  const counts: Record<CompanyOnboardingAuthStatus, number> = {
    third_party_pending: 0,
    third_party_failed: 0,
    platform_pending: 0,
    approved: 0,
    rejected: 0,
  };
  for (const row of rows) {
    if (row.status in counts) counts[row.status as CompanyOnboardingAuthStatus] = row._count._all;
  }
  return counts;
}

function toCountByAuditTaskId(rows: PrismaAuditTaskCountRow[]): Map<string, number> {
  return new Map(rows.map((row) => [row.auditTaskId, row._count._all]));
}

function toAuditTaskWriteData(task: Omit<CompanyOnboardingAuditTask, 'auditTaskId'>) {
  return {
    auditType: task.auditType,
    companyId: task.company.companyId,
    adminMobile: task.company.adminMobile,
    companyName: task.company.companyName,
    companyShortName: task.company.companyShortName,
    unifiedSocialCreditCode: task.company.unifiedSocialCreditCode,
    legalPersonName: task.company.legalPersonName,
    companyNature: task.company.companyNature,
    companySize: task.company.companySize ?? null,
    industry: task.company.industry,
    registeredAddress: task.company.registeredAddress,
    accessibilityTags: task.company.accessibilityTags,
    recruitmentContactName: task.company.recruitmentContactName,
    recruitmentContactMobile: task.company.recruitmentContactMobile,
    landlinePhone: task.company.landlinePhone,
    wechatId: task.company.wechatId,
    contactEmail: task.company.contactEmail,
    companyBenefits: task.company.companyBenefits,
    companyIntroduction: task.company.companyIntroduction,
    mainBusiness: task.company.mainBusiness,
    talentDevelopment: task.company.talentDevelopment,
    logoFileId: task.company.logoFile?.fileId ?? null,
    businessLicenseFileId: task.company.businessLicenseFile?.fileId ?? null,
    authStatus: task.authStatus,
    status: task.status,
    rejectReason: task.rejectReason,
    submittedAt: new Date(task.submittedAt),
    reviewedAt: task.reviewedAt ? new Date(task.reviewedAt) : null,
    latestUpdatedAt: new Date(task.latestUpdatedAt),
    uniqueKey: task.uniqueKey,
    reviewerId: task.reviewerId,
  };
}

function toExistingFileWriteData(input: Parameters<typeof toFileCreateData>[0]): Record<string, unknown> {
  const data = toFileCreateData(input);
  if (input.publicUrl.startsWith('/api/v1/materials/')) {
    delete data.publicUrl;
  }
  return data;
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
    typeof candidate.companyOnboardingAuditTask.upsert !== 'function' ||
    typeof candidate.companyOnboardingAuditTask.findFirst !== 'function' ||
    typeof candidate.companyOnboardingAuditTask.findMany !== 'function' ||
    typeof candidate.companyOnboardingAuditTask.count !== 'function' ||
    typeof candidate.companyOnboardingAuditTask.groupBy !== 'function' ||
    !candidate.file ||
    typeof candidate.file.upsert !== 'function' ||
    typeof candidate.file.findUnique !== 'function' ||
    typeof candidate.file.findMany !== 'function' ||
    !candidate.companyOnboardingAuditHistory ||
    typeof candidate.companyOnboardingAuditHistory.create !== 'function' ||
    typeof candidate.companyOnboardingAuditHistory.findMany !== 'function' ||
    typeof candidate.companyOnboardingAuditHistory.count !== 'function' ||
    typeof candidate.companyOnboardingAuditHistory.groupBy !== 'function' ||
    !candidate.companyOnboardingOperationLog ||
    typeof candidate.companyOnboardingOperationLog.create !== 'function' ||
    typeof candidate.companyOnboardingOperationLog.count !== 'function' ||
    typeof candidate.companyOnboardingOperationLog.groupBy !== 'function' ||
    !candidate.companyMemberProfile ||
    typeof candidate.companyMemberProfile.upsert !== 'function'
  ) {
    return null;
  }

  return new CompanyOnboardingPrismaRepository(candidate as CompanyOnboardingPrismaClient);
}
