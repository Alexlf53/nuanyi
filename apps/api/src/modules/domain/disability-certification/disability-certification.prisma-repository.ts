import { AuditStatus } from '@nuanyi/shared-kernel';
import {
  DisabilityCertificationAuditTask,
  DisabilityCertificationAuditType,
  DisabilityCertificationLogOperations,
  DisabilityCertificationOperationLogEntry,
  DisabilityCertificationStatusHistoryEntry,
} from './disability-certification.contracts';

export const DISABILITY_CERTIFICATION_PRISMA_REPOSITORY = Symbol(
  'DISABILITY_CERTIFICATION_PRISMA_REPOSITORY',
);

export interface PrismaDisabilityCertificationMaterialRowLike {
  id: string;
  applicationId: string;
  fileName: string;
  fileUrl: string;
  mimeType: string | null;
  fileSize: number | null;
  storageProvider?: string | null;
  storageRef?: string | null;
  uploadedAt: Date | string;
}

export interface PrismaDisabilityCertificationStatusHistoryRowLike {
  id: string;
  applicationId: string;
  fromStatus: string | null;
  toStatus: string;
  operatorId: string | null;
  remark: string | null;
  createdAt: Date | string;
}

export interface PrismaDisabilityCertificationOperationLogRowLike {
  id: string;
  applicationId: string;
  operation: string;
  operatorId: string | null;
  remark: string | null;
  createdAt: Date | string;
}

export interface PrismaDisabilityCertificationApplicationRowLike {
  id: string;
  auditTaskId: string;
  auditType: string;
  userId: string;
  applicantName: string | null;
  applicantMobile: string | null;
  applicantMobileMasked: string | null;
  applicantRealName: string | null;
  disabilityType: string;
  disabilityLevel: string | null;
  certificateNumber: string;
  certificateNumberMasked: string;
  certificateValidFrom: Date | string | null;
  certificateValidTo: Date | string | null;
  status: string;
  rejectReason: string | null;
  submittedAt: Date | string;
  reviewedAt: Date | string | null;
  latestUpdatedAt: Date | string;
  reviewerId: string | null;
  riskResult: string | null;
  materials: PrismaDisabilityCertificationMaterialRowLike[];
  statusHistory: PrismaDisabilityCertificationStatusHistoryRowLike[];
  operationLogs: PrismaDisabilityCertificationOperationLogRowLike[];
}

export interface DisabilityCertificationPrismaTask extends DisabilityCertificationAuditTask {
  statusHistory: DisabilityCertificationStatusHistoryEntry[];
  operationLogs: DisabilityCertificationOperationLogEntry[];
}

export interface DisabilityCertificationPrismaTransaction {
  disabilityCertificationApplication: {
    create(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike>;
    update(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike>;
    upsert(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike>;
  };
  disabilityCertificationMaterial: {
    createMany(args: Record<string, unknown>): Promise<unknown>;
    deleteMany(args: Record<string, unknown>): Promise<unknown>;
  };
  disabilityCertificationStatusHistory: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
  disabilityCertificationOperationLog: {
    create(args: Record<string, unknown>): Promise<unknown>;
  };
}

export interface DisabilityCertificationPrismaClient extends DisabilityCertificationPrismaTransaction {
  disabilityCertificationApplication: DisabilityCertificationPrismaTransaction['disabilityCertificationApplication'] & {
    findMany(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike[]>;
    findFirst(args: Record<string, unknown>): Promise<PrismaDisabilityCertificationApplicationRowLike | null>;
  };
  $transaction<T>(callback: (tx: DisabilityCertificationPrismaTransaction) => Promise<T>): Promise<T>;
}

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

export interface DisabilityCertificationRepositoryPort {
  list(): Promise<DisabilityCertificationPrismaTask[]>;
  findById(auditTaskId: string): Promise<DisabilityCertificationPrismaTask | null>;
  findLatestByUserId(userId: string): Promise<DisabilityCertificationPrismaTask | null>;
  submit(task: DisabilityCertificationPrismaTask): Promise<DisabilityCertificationPrismaTask>;
  review(task: DisabilityCertificationPrismaTask): Promise<DisabilityCertificationPrismaTask>;
}

export class DisabilityCertificationPrismaRepository implements DisabilityCertificationRepositoryPort {
  constructor(private readonly prisma: DisabilityCertificationPrismaClient) {}

  async list(): Promise<DisabilityCertificationPrismaTask[]> {
    const rows = await this.prisma.disabilityCertificationApplication.findMany({
      where: { auditType: DisabilityCertificationAuditType },
      include: disabilityCertificationPrismaInclude,
      orderBy: disabilityCertificationPrismaOrderBy,
    });

    return rows.map(mapPrismaDisabilityCertificationRowToTask);
  }

  async findById(auditTaskId: string): Promise<DisabilityCertificationPrismaTask | null> {
    const row = await this.prisma.disabilityCertificationApplication.findFirst({
      where: {
        auditTaskId,
        auditType: DisabilityCertificationAuditType,
      },
      include: disabilityCertificationPrismaInclude,
    });

    return row ? mapPrismaDisabilityCertificationRowToTask(row) : null;
  }

  async findLatestByUserId(userId: string): Promise<DisabilityCertificationPrismaTask | null> {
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

  async submit(task: DisabilityCertificationPrismaTask): Promise<DisabilityCertificationPrismaTask> {
    await this.prisma.$transaction(async (tx) => {
      await tx.disabilityCertificationApplication.upsert({
        where: { auditTaskId: task.auditTaskId },
        create: toApplicationCreateData(task),
        update: toApplicationSubmissionUpdateData(task),
      });
      await tx.disabilityCertificationMaterial.deleteMany({
        where: { applicationId: task.applicationId },
      });
      await tx.disabilityCertificationMaterial.createMany({
        data: task.materials.map((material) => toMaterialCreateData(task.applicationId, material)),
      });
      await tx.disabilityCertificationStatusHistory.create({
        data: toLatestStatusHistoryCreateData(task),
      });
      await tx.disabilityCertificationOperationLog.create({
        data: toLatestOperationLogCreateData(task),
      });
    });

    return task;
  }

  async review(task: DisabilityCertificationPrismaTask): Promise<DisabilityCertificationPrismaTask> {
    await this.prisma.$transaction(async (tx) => {
      await tx.disabilityCertificationApplication.update({
        where: { auditTaskId: task.auditTaskId },
        data: toApplicationReviewUpdateData(task),
      });
      await tx.disabilityCertificationStatusHistory.create({
        data: toLatestStatusHistoryCreateData(task),
      });
      await tx.disabilityCertificationOperationLog.create({
        data: toLatestOperationLogCreateData(task),
      });
    });

    return task;
  }
}

export function createDisabilityCertificationPrismaRepositoryProvider(
  prisma: DisabilityCertificationPrismaClient | undefined,
): DisabilityCertificationRepositoryPort | null {
  return prisma ? new DisabilityCertificationPrismaRepository(prisma) : null;
}

export function mapPrismaDisabilityCertificationRowToTask(
  row: PrismaDisabilityCertificationApplicationRowLike,
): DisabilityCertificationPrismaTask {
  return {
    auditTaskId: row.auditTaskId,
    auditType: DisabilityCertificationAuditType,
    applicationId: row.id,
    applicant: {
      userId: row.userId,
      name: row.applicantName ?? '',
      mobile: row.applicantMobile ?? '',
      mobileMasked: row.applicantMobileMasked ?? '',
      realName: row.applicantRealName ?? undefined,
    },
    disabilityType: row.disabilityType,
    disabilityLevel: row.disabilityLevel ?? undefined,
    certificateNumber: row.certificateNumber,
    certificateNumberMasked: row.certificateNumberMasked,
    certificateValidFrom: toDateString(row.certificateValidFrom),
    certificateValidTo: toDateString(row.certificateValidTo),
    materials: row.materials.map((material) => ({
      materialId: material.id,
      fileName: material.fileName,
      fileUrl: material.fileUrl,
      mimeType: material.mimeType ?? undefined,
      fileSize: material.fileSize ?? undefined,
      uploadedAt: toIsoString(material.uploadedAt),
    })),
    status: toDisabilityCertificationStatus(row.status),
    rejectReason: row.rejectReason,
    submittedAt: toIsoString(row.submittedAt),
    reviewedAt: row.reviewedAt ? toIsoString(row.reviewedAt) : null,
    latestUpdatedAt: toIsoString(row.latestUpdatedAt),
    reviewerId: row.reviewerId,
    riskResult: row.riskResult,
    statusHistory: row.statusHistory.map(mapPrismaDisabilityCertificationStatusHistory),
    operationLogs: row.operationLogs.map(mapPrismaDisabilityCertificationOperationLog),
  };
}

export function mapPrismaDisabilityCertificationStatusHistory(
  row: PrismaDisabilityCertificationStatusHistoryRowLike,
): DisabilityCertificationStatusHistoryEntry {
  return {
    historyId: row.id,
    fromStatus: row.fromStatus ? toDisabilityCertificationStatus(row.fromStatus) : null,
    toStatus: toDisabilityCertificationStatus(row.toStatus),
    operatorId: row.operatorId,
    remark: row.remark,
    createdAt: toIsoString(row.createdAt),
  };
}

export function mapPrismaDisabilityCertificationOperationLog(
  row: PrismaDisabilityCertificationOperationLogRowLike,
): DisabilityCertificationOperationLogEntry {
  return {
    logId: row.id,
    operation: toDisabilityCertificationOperation(row.operation),
    operatorId: row.operatorId,
    remark: row.remark,
    createdAt: toIsoString(row.createdAt),
  };
}

function toApplicationCreateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  return {
    id: task.applicationId,
    auditTaskId: task.auditTaskId,
    auditType: task.auditType,
    userId: task.applicant.userId,
    applicantName: task.applicant.name || null,
    applicantMobile: task.applicant.mobile || null,
    applicantMobileMasked: task.applicant.mobileMasked || null,
    applicantRealName: task.applicant.realName ?? null,
    disabilityType: task.disabilityType,
    disabilityLevel: task.disabilityLevel ?? null,
    certificateNumber: task.certificateNumber,
    certificateNumberMasked: task.certificateNumberMasked,
    certificateValidFrom: task.certificateValidFrom ? new Date(task.certificateValidFrom) : null,
    certificateValidTo: task.certificateValidTo ? new Date(task.certificateValidTo) : null,
    status: task.status,
    rejectReason: task.rejectReason,
    submittedAt: new Date(task.submittedAt),
    reviewedAt: task.reviewedAt ? new Date(task.reviewedAt) : null,
    latestUpdatedAt: new Date(task.latestUpdatedAt),
    reviewerId: task.reviewerId,
    riskResult: task.riskResult,
    updatedAt: new Date(task.latestUpdatedAt),
  };
}

function toApplicationSubmissionUpdateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  return {
    disabilityType: task.disabilityType,
    disabilityLevel: task.disabilityLevel ?? null,
    certificateNumber: task.certificateNumber,
    certificateNumberMasked: task.certificateNumberMasked,
    certificateValidFrom: task.certificateValidFrom ? new Date(task.certificateValidFrom) : null,
    certificateValidTo: task.certificateValidTo ? new Date(task.certificateValidTo) : null,
    status: task.status,
    rejectReason: null,
    submittedAt: new Date(task.submittedAt),
    reviewedAt: null,
    latestUpdatedAt: new Date(task.latestUpdatedAt),
    reviewerId: null,
    riskResult: task.riskResult,
    updatedAt: new Date(task.latestUpdatedAt),
  };
}

function toApplicationReviewUpdateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  return {
    status: task.status,
    rejectReason: task.rejectReason,
    reviewedAt: task.reviewedAt ? new Date(task.reviewedAt) : null,
    latestUpdatedAt: new Date(task.latestUpdatedAt),
    reviewerId: task.reviewerId,
    updatedAt: new Date(task.latestUpdatedAt),
  };
}

function toMaterialCreateData(
  applicationId: string,
  material: DisabilityCertificationPrismaTask['materials'][number],
): Record<string, unknown> {
  return {
    id: material.materialId,
    applicationId,
    fileName: material.fileName,
    fileUrl: material.fileUrl,
    mimeType: material.mimeType ?? null,
    fileSize: material.fileSize ?? null,
    uploadedAt: new Date(material.uploadedAt),
  };
}

function toLatestStatusHistoryCreateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  const history = task.statusHistory.at(-1);

  if (!history) {
    throw new Error('Disability certification status history is required');
  }

  return {
    id: history.historyId,
    applicationId: task.applicationId,
    fromStatus: history.fromStatus ?? null,
    toStatus: history.toStatus,
    operatorId: history.operatorId ?? null,
    remark: history.remark ?? null,
    createdAt: new Date(history.createdAt),
  };
}

function toLatestOperationLogCreateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  const log = task.operationLogs.at(-1);

  if (!log) {
    throw new Error('Disability certification operation log is required');
  }

  return {
    id: log.logId,
    applicationId: task.applicationId,
    operation: log.operation,
    operatorId: log.operatorId ?? null,
    remark: log.remark ?? null,
    createdAt: new Date(log.createdAt),
  };
}

function toDisabilityCertificationStatus(status: string) {
  if (
    status === AuditStatus.PlatformPending ||
    status === AuditStatus.Approved ||
    status === AuditStatus.Rejected
  ) {
    return status;
  }

  throw new Error(`Unsupported disability certification status: ${status}`);
}

function toDisabilityCertificationOperation(operation: string) {
  if (
    operation === DisabilityCertificationLogOperations.Submit ||
    operation === DisabilityCertificationLogOperations.Approve ||
    operation === DisabilityCertificationLogOperations.Reject
  ) {
    return operation;
  }

  throw new Error(`Unsupported disability certification operation: ${operation}`);
}

function toIsoString(value: Date | string): string {
  return value instanceof Date ? value.toISOString() : value;
}

function toDateString(value: Date | string | null): string | null {
  if (!value) {
    return null;
  }

  return toIsoString(value).slice(0, 10);
}
