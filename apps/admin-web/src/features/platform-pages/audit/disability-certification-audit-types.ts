import type {
  DisabilityCertificationAuditActionResultDto as SharedDisabilityCertificationAuditActionResultDto,
  DisabilityCertificationAuditDetailDto as SharedDisabilityCertificationAuditDetailDto,
  DisabilityCertificationAuditListItemDto as SharedDisabilityCertificationAuditListItemDto,
  DisabilityCertificationAuditListResponseDto as SharedDisabilityCertificationAuditListResponseDto,
  DisabilityCertificationAuditLogsDto,
  DisabilityCertificationAuditStatus as SharedDisabilityCertificationAuditStatus,
  DisabilityCertificationAuditStatusCountsDto,
  DisabilityCertificationAuditStatusHistoryDto,
  DisabilityCertificationMaterialType,
} from '@nuanyi/shared-kernel';
import type { AdminTabCountMap } from '../shared/admin-tabs';
import type { ReviewLogDrawerDetail } from '../shared/review-log-drawer';

export type {
  DisabilityCertificationAuditLogsDto,
  DisabilityCertificationAuditStatusCountsDto,
  DisabilityCertificationAuditStatusHistoryDto,
  SharedDisabilityCertificationAuditStatus,
};

export type DisabilityCertificationAuditMaterialDto = {
  fileId: string;
  materialType?: DisabilityCertificationMaterialType;
  fileName: string;
  mimeType?: string;
  fileSize?: number;
  uploadedAt: string;
};

export type DisabilityCertificationAuditListItemDto = Omit<
  SharedDisabilityCertificationAuditListItemDto,
  'materials'
> & {
  materials: DisabilityCertificationAuditMaterialDto[];
};

export type DisabilityCertificationAuditDetailDto = Omit<
  SharedDisabilityCertificationAuditDetailDto,
  'materials'
> & {
  materials: DisabilityCertificationAuditMaterialDto[];
};

export type DisabilityCertificationAuditActionResultDto = Omit<
  SharedDisabilityCertificationAuditActionResultDto,
  'auditTask'
> & {
  auditTask: DisabilityCertificationAuditDetailDto;
};

export type DisabilityCertificationAuditListResponseDto = Omit<
  SharedDisabilityCertificationAuditListResponseDto,
  'items'
> & {
  items: DisabilityCertificationAuditListItemDto[];
};

export type DisabilityCertificationAuditStatus = 'pending_review' | 'approved' | 'rejected';
export type DisabilityCertificationAuditTabKey = 'pending' | 'all' | 'approved' | 'rejected';
export type DisabilityCertificationAuditReviewAction = 'approve' | 'reject';

export type DisabilityCertificationAuditRow = {
  key: string;
  applicantName: string;
  maskedMobile: string;
  maskedCertificateNumber: string;
  disabilityCategory: string;
  disabilityLevel: string;
  certificateValidUntil: string;
  submittedAt: string;
  status: DisabilityCertificationAuditStatus;
  reviewRemark: string;
};

export type DisabilityCertificationAuditDetail = DisabilityCertificationAuditRow & {
  applicantId: string;
  certificateIssuedAt: string;
  certificateFileId?: string;
  identityProofFileId?: string;
};

export type DisabilityCertificationAuditListQuery = {
  keyword?: string;
  status?: DisabilityCertificationAuditTabKey;
  disabilityCategory?: string;
  disabilityLevel?: string;
  dateRange?: [string, string] | null;
  page: number;
  pageSize: number;
};

export type DisabilityCertificationAuditListResult = {
  rows: DisabilityCertificationAuditRow[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  tabCounts: AdminTabCountMap<DisabilityCertificationAuditTabKey>;
};

export type DisabilityCertificationAuditAdapter = {
  list(query: DisabilityCertificationAuditListQuery): Promise<DisabilityCertificationAuditListResult>;
  detail(certificationId: string): Promise<DisabilityCertificationAuditDetail>;
  approve(certificationId: string): Promise<DisabilityCertificationAuditDetail>;
  reject(certificationId: string, rejectReason: string): Promise<DisabilityCertificationAuditDetail>;
  logDetail(certificationId: string, query?: { page?: number; pageSize?: number }): Promise<ReviewLogDrawerDetail>;
};

export type DisabilityCertificationAuditReadAdapter = Pick<
  DisabilityCertificationAuditAdapter,
  'list' | 'detail' | 'logDetail'
>;
