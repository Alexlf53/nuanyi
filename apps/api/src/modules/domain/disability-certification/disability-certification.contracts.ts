import {
  AuditStatus,
  AuditType,
  type DisabilityCertificationAuditLogEntryDto,
  type DisabilityCertificationAuditStatusCountsDto,
  type DisabilityCertificationAuditLogsDto,
  type DisabilityCertificationAuditStatus,
  type DisabilityCertificationAuditStatusHistoryDto,
  type DisabilityCertificationMaterialType,
} from '@nuanyi/shared-kernel';

export const DisabilityCertificationAuditType = AuditType.DisabilityCertificate;

export interface DisabilityCertificationApplicantSnapshot {
  userId: string;
  name: string;
  mobile: string;
  mobileMasked: string;
  realName?: string;
}

export interface DisabilityCertificationStoredMaterial {
  materialId: string;
  materialType?: DisabilityCertificationMaterialType;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
  uploadedAt: string;
}

export interface DisabilityCertificationAuditTask {
  auditTaskId: string;
  auditType: typeof DisabilityCertificationAuditType;
  applicationId: string;
  applicant: DisabilityCertificationApplicantSnapshot;
  disabilityType: string;
  disabilityLevel?: string;
  certificateNumber: string;
  certificateNumberMasked: string;
  certificateValidFrom?: string | null;
  certificateValidTo?: string | null;
  materials: DisabilityCertificationStoredMaterial[];
  status: DisabilityCertificationAuditStatus;
  rejectReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  latestUpdatedAt: string;
  reviewerId: string | null;
  riskResult: string | null;
}

export interface DisabilityCertificationCurrentReadTask extends DisabilityCertificationAuditTask {
  statusHistory: DisabilityCertificationStatusHistoryEntry[];
}

export interface DisabilityCertificationSubmittedAuditTask
  extends Omit<DisabilityCertificationAuditTask, 'applicant'> {
  applicant: DisabilityCertificationApplicantSnapshot & { realName: string };
}

export interface DisabilityCertificationAuditQuery {
  keyword?: string;
  status?: string;
  disabilityType?: string;
  disabilityLevel?: string;
  submittedFrom?: string;
  submittedTo?: string;
  page?: number;
  pageSize?: number;
  reviewerAccountId?: string;
}

export interface DisabilityCertificationAuditListResult {
  items: DisabilityCertificationAuditTask[];
  total: number;
  statusCounts: DisabilityCertificationAuditStatusCountsDto;
}

export interface ReviewDisabilityCertificationAuditInput {
  auditTaskId: string;
  result: 'approved' | 'rejected';
  rejectReason?: string;
  reviewerId?: string;
}

export interface SubmitDisabilityCertificationInput {
  disabilityType: string;
  disabilityLevel?: string;
  certificateNumber?: string;
  certificateValidFrom?: string | null;
  certificateValidTo?: string | null;
  materials: Array<{
    materialId: string;
    materialType: DisabilityCertificationMaterialType;
    fileName: string;
    fileUrl: string;
    mimeType?: string;
    fileSize?: number;
  }>;
  userId: string;
  applicantRealName: string;
  applicantMobile: string;
}

export type DisabilityCertificationStatusHistoryEntry =
  DisabilityCertificationAuditStatusHistoryDto;

export type DisabilityCertificationOperationLogEntry =
  DisabilityCertificationAuditLogEntryDto;

export type DisabilityCertificationAuditLogsResult = Omit<
  DisabilityCertificationAuditLogsDto,
  'pagination'
>;

export const DisabilityCertificationLogOperations = {
  Submit: '用户提交残疾证审核',
  Approve: '平台审核通过',
  Reject: '平台审核驳回',
} as const satisfies Record<string, DisabilityCertificationOperationLogEntry['operation']>;

export const DISABILITY_CERTIFICATION_REVIEWABLE_STATUS = AuditStatus.PlatformPending;
