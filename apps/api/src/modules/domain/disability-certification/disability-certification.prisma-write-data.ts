import type { DisabilityCertificationSubmittedPrismaTask, DisabilityCertificationPrismaTask } from './disability-certification.prisma-mapper';

export function toApplicationCreateData(task: DisabilityCertificationSubmittedPrismaTask): Record<string, unknown> {
  return {
    id: task.applicationId,
    auditTaskId: task.auditTaskId,
    auditType: task.auditType,
    userId: task.applicant.userId,
    applicantName: task.applicant.name || null,
    applicantMobile: task.applicant.mobile || null,
    applicantMobileMasked: task.applicant.mobileMasked || null,
    applicantRealName: task.applicant.realName,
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

export function toApplicationSubmissionUpdateData(task: DisabilityCertificationSubmittedPrismaTask): Record<string, unknown> {
  return {
    applicantName: task.applicant.name,
    applicantMobile: task.applicant.mobile,
    applicantMobileMasked: task.applicant.mobileMasked,
    applicantRealName: task.applicant.realName,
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

export function toApplicationReviewUpdateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
  return {
    status: task.status,
    rejectReason: task.rejectReason,
    reviewedAt: task.reviewedAt ? new Date(task.reviewedAt) : null,
    latestUpdatedAt: new Date(task.latestUpdatedAt),
    reviewerId: task.reviewerId,
    updatedAt: new Date(task.latestUpdatedAt),
  };
}

export function toMaterialCreateData(
  applicationId: string,
  material: DisabilityCertificationPrismaTask['materials'][number],
): Record<string, unknown> {
  return {
    id: material.materialId,
    applicationId,
    materialType: material.materialType ?? null,
    fileName: material.fileName,
    fileUrl: material.fileUrl,
    mimeType: material.mimeType ?? null,
    fileSize: material.fileSize ?? null,
    uploadedAt: new Date(material.uploadedAt),
  };
}

export function toLatestStatusHistoryCreateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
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

export function toLatestOperationLogCreateData(task: DisabilityCertificationPrismaTask): Record<string, unknown> {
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
