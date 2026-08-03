import { randomUUID } from 'node:crypto';
import { AuditStatus } from '@nuanyi/shared-kernel';
import { DisabilityCertificationAuditTask, DisabilityCertificationAuditType, DisabilityCertificationCurrentReadTask } from './disability-certification.contracts';
import type {
  DisabilityCertificationRepositoryListQuery,
  DisabilityCertificationRepositoryListResult,
  DisabilityCertificationRepositoryPort,
} from './disability-certification.repository';
import type { DisabilityCertificationPrismaClient } from './disability-certification.prisma-provider';
import {
  DisabilityCertificationPrismaTask,
  DisabilityCertificationSubmittedPrismaTask,
  mapPrismaDisabilityCertificationRowToTask,
} from './disability-certification.prisma-mapper';
import {
  toApplicationCreateData,
  toApplicationReviewUpdateData,
  toApplicationSubmissionUpdateData,
  toLatestOperationLogCreateData,
  toLatestStatusHistoryCreateData,
  toMaterialCreateData,
} from './disability-certification.prisma-write-data';
import { toFileCreateData } from '../../foundation/files/file-metadata.prisma-write-data';

export {
  createDisabilityCertificationPrismaRepositoryProvider,
  createDisabilityCertificationPrismaRepositoryProviderFromUnknown,
  createDisabilityCertificationRepositoryProviderForMode,
  DisabilityCertificationProviderDecision,
  DisabilityCertificationPrismaClient,
  DisabilityCertificationPrismaTransaction,
} from './disability-certification.prisma-provider';
export {
  seedDisabilityCertificationPrismaDevRecords,
  shouldSeedDisabilityCertificationPrismaDevRecords,
} from './disability-certification.dev-seed';
export {
  DisabilityCertificationPrismaTask,
  mapPrismaDisabilityCertificationOperationLog,
  mapPrismaDisabilityCertificationRowToTask,
  mapPrismaDisabilityCertificationStatusHistory,
  PrismaDisabilityCertificationApplicationRowLike,
  PrismaDisabilityCertificationMaterialRowLike,
  PrismaDisabilityCertificationOperationLogRowLike,
  PrismaDisabilityCertificationStatusHistoryRowLike,
} from './disability-certification.prisma-mapper';

export const DISABILITY_CERTIFICATION_PRISMA_REPOSITORY = Symbol(
  'DISABILITY_CERTIFICATION_PRISMA_REPOSITORY',
);

export const disabilityCertificationPrismaInclude = {
  materials: {
    orderBy: { uploadedAt: 'desc' },
  },
  statusHistory: {
    orderBy: { createdAt: 'asc' },
  },
  operationLogs: {
    orderBy: { createdAt: 'asc' },
  },
} as const;

export const disabilityCertificationPrismaOrderBy = [
  { latestUpdatedAt: 'desc' },
  { id: 'desc' },
] as const;

const disabilityCertificationCurrentPrismaInclude = {
  materials: {
    orderBy: { uploadedAt: 'desc' },
  },
  statusHistory: {
    orderBy: { createdAt: 'asc' },
  },
} as const;

type DisabilityCertificationPrismaWhereCondition = Record<string, unknown>;

interface DisabilityCertificationPrismaWhere extends Record<string, unknown> {
  OR?: DisabilityCertificationPrismaWhereCondition[];
  AND?: DisabilityCertificationPrismaWhereCondition[];
}

export class DisabilityCertificationPrismaRepository implements DisabilityCertificationRepositoryPort {
  constructor(private readonly prisma: DisabilityCertificationPrismaClient) {}

  async list(): Promise<DisabilityCertificationAuditTask[]> {
    const rows = await this.prisma.disabilityCertificationApplication.findMany({
      where: { auditType: DisabilityCertificationAuditType },
      include: disabilityCertificationPrismaInclude,
      orderBy: disabilityCertificationPrismaOrderBy,
    });

    return rows.map(mapPrismaDisabilityCertificationRowToTask);
  }

  async search(query: DisabilityCertificationRepositoryListQuery): Promise<DisabilityCertificationRepositoryListResult> {
    const baseWhere = createDisabilityCertificationPrismaWhere(query);
    const statusWhere = query.status ? { ...baseWhere, status: query.status } : baseWhere;
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 20;
    const [total, platformPendingTotal, approvedTotal, rejectedTotal, rows] = await Promise.all([
      this.prisma.disabilityCertificationApplication.count({ where: statusWhere }),
      this.prisma.disabilityCertificationApplication.count({
        where: { ...baseWhere, status: AuditStatus.PlatformPending },
      }),
      this.prisma.disabilityCertificationApplication.count({
        where: { ...baseWhere, status: AuditStatus.Approved },
      }),
      this.prisma.disabilityCertificationApplication.count({
        where: { ...baseWhere, status: AuditStatus.Rejected },
      }),
      this.prisma.disabilityCertificationApplication.findMany({
        where: statusWhere,
        include: disabilityCertificationPrismaInclude,
        orderBy: disabilityCertificationPrismaOrderBy,
        skip: (page - 1) * pageSize,
        take: pageSize,
      }),
    ]);

    return {
      items: rows.map(mapPrismaDisabilityCertificationRowToTask),
      total,
      statusCounts: {
        total: platformPendingTotal + approvedTotal + rejectedTotal,
        [AuditStatus.PlatformPending]: platformPendingTotal,
        [AuditStatus.Approved]: approvedTotal,
        [AuditStatus.Rejected]: rejectedTotal,
      },
    };
  }

  async findById(auditTaskId: string): Promise<DisabilityCertificationAuditTask | null> {
    const row = await this.prisma.disabilityCertificationApplication.findFirst({
      where: {
        auditTaskId,
        auditType: DisabilityCertificationAuditType,
      },
      include: disabilityCertificationPrismaInclude,
    });

    return row ? mapPrismaDisabilityCertificationRowToTask(row) : null;
  }

  async findLatestByUserId(userId: string): Promise<DisabilityCertificationAuditTask | null> {
    const row = await this.prisma.disabilityCertificationApplication.findFirst({
      where: {
        userId,
        auditType: DisabilityCertificationAuditType,
      },
      include: disabilityCertificationPrismaInclude,
      orderBy: disabilityCertificationPrismaOrderBy,
    });

    return row ? mapPrismaDisabilityCertificationRowToTask(row) : null;
  }

  async findCurrentReadByUserId(userId: string): Promise<DisabilityCertificationCurrentReadTask | null> {
    const row = await this.prisma.disabilityCertificationApplication.findFirst({
      where: {
        userId,
        auditType: DisabilityCertificationAuditType,
      },
      include: disabilityCertificationCurrentPrismaInclude,
      orderBy: disabilityCertificationPrismaOrderBy,
    });
    if (!row) return null;

    const task = mapPrismaDisabilityCertificationRowToTask({ ...row, operationLogs: [] });
    return { ...task, statusHistory: task.statusHistory };
  }

  async findMaterialAccessById(materialId: string) {
    const row = await this.prisma.disabilityCertificationMaterial.findFirst?.({
      where: { id: materialId },
      select: {
        id: true,
        fileUrl: true,
        application: {
          select: {
            auditTaskId: true,
            userId: true,
          },
        },
      },
    });

    return row
      ? {
          materialId: row.id,
          candidateUserId: row.application.userId,
          auditTaskId: row.application.auditTaskId,
          fileUrl: row.fileUrl,
        }
      : null;
  }

  async submit(
    task: DisabilityCertificationSubmittedPrismaTask,
    history: DisabilityCertificationPrismaTask['statusHistory'][number],
    log: DisabilityCertificationPrismaTask['operationLogs'][number],
  ): Promise<DisabilityCertificationAuditTask> {
    const taskWithLatestRecords: DisabilityCertificationSubmittedPrismaTask = {
      ...task,
      statusHistory: [history],
      operationLogs: [log],
    };

    await this.prisma.$transaction(async (tx) => {
      await tx.disabilityCertificationApplication.upsert({
        where: { auditTaskId: taskWithLatestRecords.auditTaskId },
        create: toApplicationCreateData(taskWithLatestRecords),
        update: toApplicationSubmissionUpdateData(taskWithLatestRecords),
      });
      await tx.disabilityCertificationMaterial.deleteMany({
        where: { applicationId: taskWithLatestRecords.applicationId },
      });
      await tx.disabilityCertificationMaterial.createMany({
        data: taskWithLatestRecords.materials.map((material) =>
          toMaterialCreateData(taskWithLatestRecords.applicationId, material),
        ),
      });
      for (const material of taskWithLatestRecords.materials) {
        await tx.file.upsert({
          where: { id: material.materialId },
          create: toFileCreateData({
            id: material.materialId,
            fileName: material.fileName,
            mimeType: material.mimeType,
            fileSize: material.fileSize,
            publicUrl: material.fileUrl,
            ownerType: 'user',
            ownerId: task.applicant.userId,
            purpose: 'disability_certificate',
          }),
          update: toFileCreateData({
            id: material.materialId,
            fileName: material.fileName,
            mimeType: material.mimeType,
            fileSize: material.fileSize,
            publicUrl: material.fileUrl,
            ownerType: 'user',
            ownerId: task.applicant.userId,
            purpose: 'disability_certificate',
          }),
        });
      }
      await tx.disabilityCertificationStatusHistory.create({
        data: toLatestStatusHistoryCreateData(taskWithLatestRecords),
      });
      await tx.disabilityCertificationOperationLog.create({
        data: toLatestOperationLogCreateData(taskWithLatestRecords),
      });
    });

    return task;
  }

  async review(
    task: DisabilityCertificationAuditTask,
    history: DisabilityCertificationPrismaTask['statusHistory'][number],
    log: DisabilityCertificationPrismaTask['operationLogs'][number],
  ): Promise<DisabilityCertificationAuditTask> {
    const taskWithLatestRecords: DisabilityCertificationPrismaTask = {
      ...task,
      statusHistory: [history],
      operationLogs: [log],
    };

    await this.prisma.$transaction(async (tx) => {
      await tx.disabilityCertificationApplication.update({
        where: { auditTaskId: taskWithLatestRecords.auditTaskId },
        data: toApplicationReviewUpdateData(taskWithLatestRecords),
      });
      await tx.disabilityCertificationStatusHistory.create({
        data: toLatestStatusHistoryCreateData(taskWithLatestRecords),
      });
      await tx.disabilityCertificationOperationLog.create({
        data: toLatestOperationLogCreateData(taskWithLatestRecords),
      });
      if (taskWithLatestRecords.status === AuditStatus.Approved) {
        await tx.disabledMemberProfile.upsert({ where: { userId: taskWithLatestRecords.applicant.userId }, create: { userId: taskWithLatestRecords.applicant.userId, tierCode: 'normal', tierUpdatedAt: new Date(taskWithLatestRecords.latestUpdatedAt) }, update: {} });
      }
    });

    return task;
  }

  async listStatusHistory(auditTaskId: string): Promise<DisabilityCertificationPrismaTask['statusHistory']> {
    const task = await this.findById(auditTaskId);

    return task ? (task as DisabilityCertificationPrismaTask).statusHistory : [];
  }

  async listOperationLogs(auditTaskId: string): Promise<DisabilityCertificationPrismaTask['operationLogs']> {
    const task = await this.findById(auditTaskId);

    return task ? (task as DisabilityCertificationPrismaTask).operationLogs : [];
  }

  createAuditTaskId(): string {
    return `disability-certification-audit-${randomUUID()}`;
  }

  createApplicationId(): string {
    return `disability-certification-${randomUUID()}`;
  }
}

function createDisabilityCertificationPrismaWhere(
  query: DisabilityCertificationRepositoryListQuery,
): DisabilityCertificationPrismaWhere {
  const where: DisabilityCertificationPrismaWhere = {
    auditType: DisabilityCertificationAuditType,
  };

  if (query.keyword) {
    where.OR = [
      { auditTaskId: { contains: query.keyword } },
      { id: { contains: query.keyword } },
      { applicantName: { contains: query.keyword } },
      { applicantMobile: { contains: query.keyword } },
      { applicantMobileMasked: { contains: query.keyword } },
      { applicantRealName: { contains: query.keyword } },
      { disabilityType: { contains: query.keyword } },
      { disabilityLevel: { contains: query.keyword } },
      { certificateNumber: { contains: query.keyword } },
      { certificateNumberMasked: { contains: query.keyword } },
    ];
  }
  if (query.disabilityType) {
    where.disabilityType = query.disabilityType;
  }
  if (query.disabilityLevel) {
    where.disabilityLevel = query.disabilityLevel;
  }
  if (query.submittedFrom || query.submittedTo) {
    where.submittedAt = {
      ...(query.submittedFrom ? { gte: new Date(query.submittedFrom) } : {}),
      ...(query.submittedTo ? { lte: new Date(query.submittedTo) } : {}),
    };
  }
  if (query.reviewerAccountId) {
    where.AND = [
      ...(where.AND ?? []),
      {
        OR: [
          { reviewerId: query.reviewerAccountId },
          { reviewerId: null },
        ],
      },
    ];
  }

  return where;
}
