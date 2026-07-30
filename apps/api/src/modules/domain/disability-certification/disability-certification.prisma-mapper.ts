import { AuditStatus } from '@nuanyi/shared-kernel';
import { DisabilityCertificationMaterialType } from '@nuanyi/shared-kernel';
import {
  DisabilityCertificationAuditTask,
  DisabilityCertificationSubmittedAuditTask,
  DisabilityCertificationAuditType,
  DisabilityCertificationLogOperations,
  DisabilityCertificationOperationLogEntry,
  DisabilityCertificationStatusHistoryEntry,
} from './disability-certification.contracts';

export interface PrismaDisabilityCertificationMaterialRowLike {
  id: string;
  applicationId: string;
  materialType?: string | null;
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

export interface DisabilityCertificationSubmittedPrismaTask
  extends Omit<DisabilityCertificationPrismaTask, 'applicant'>,
    DisabilityCertificationSubmittedAuditTask {}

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
      materialType: toMaterialType(material.materialType),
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
    operationLogs: row.operationLogs.map((log) =>
      mapPrismaDisabilityCertificationOperationLog(
        log,
        row.statusHistory.find((history) => toIsoString(history.createdAt) === toIsoString(log.createdAt)),
      ),
    ),
  };
}

function toMaterialType(value: string | null | undefined): DisabilityCertificationMaterialType | undefined {
  return value === 'certificate_front' || value === 'certificate_back' || value === 'supplementary'
    ? value
    : undefined;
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
    action: toHistoryAction(row.fromStatus, row.toStatus),
    actorId: row.operatorId,
    actorType: toActorTypeFromStatus(row.fromStatus),
    reason: row.remark,
    source: toSourceFromStatus(row.fromStatus),
  };
}

export function mapPrismaDisabilityCertificationOperationLog(
  row: PrismaDisabilityCertificationOperationLogRowLike,
  history?: PrismaDisabilityCertificationStatusHistoryRowLike,
): DisabilityCertificationOperationLogEntry {
  const operation = toDisabilityCertificationOperation(row.operation);

  return {
    logId: row.id,
    operation,
    operatorId: row.operatorId,
    remark: row.remark,
    createdAt: toIsoString(row.createdAt),
    action: toOperationAction(operation),
    actorId: row.operatorId,
    actorType: toActorTypeFromOperation(operation),
    fromStatus: history?.fromStatus ? toDisabilityCertificationStatus(history.fromStatus) : null,
    toStatus: history?.toStatus ? toDisabilityCertificationStatus(history.toStatus) : undefined,
    reason: row.remark ?? history?.remark ?? null,
    source: toSourceFromOperation(operation),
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

function toHistoryAction(fromStatus: string | null, toStatus: string) {
  if (!fromStatus && toStatus === AuditStatus.PlatformPending) {
    return 'submit';
  }
  if (toStatus === AuditStatus.Approved) {
    return 'approve';
  }
  if (toStatus === AuditStatus.Rejected) {
    return 'reject';
  }

  return 'submit';
}

function toOperationAction(operation: DisabilityCertificationOperationLogEntry['operation']) {
  if (operation === DisabilityCertificationLogOperations.Approve) {
    return 'approve';
  }
  if (operation === DisabilityCertificationLogOperations.Reject) {
    return 'reject';
  }

  return 'submit';
}

function toActorTypeFromStatus(fromStatus: string | null) {
  return fromStatus ? 'platform_admin' : 'miniapp_user';
}

function toActorTypeFromOperation(operation: DisabilityCertificationOperationLogEntry['operation']) {
  return operation === DisabilityCertificationLogOperations.Submit ? 'miniapp_user' : 'platform_admin';
}

function toSourceFromStatus(fromStatus: string | null) {
  return fromStatus ? 'admin' : 'miniapp';
}

function toSourceFromOperation(operation: DisabilityCertificationOperationLogEntry['operation']) {
  return operation === DisabilityCertificationLogOperations.Submit ? 'miniapp' : 'admin';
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
