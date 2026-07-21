import type {
  DisabilityCertificationAuditActionResultDto,
  DisabilityCertificationAuditDetailDto,
  DisabilityCertificationAuditListItemDto,
  DisabilityCertificationAuditListResponseDto,
  DisabilityCertificationAuditLogsDto,
  DisabilityCertificationAuditStatus as SharedDisabilityCertificationAuditStatus,
  DisabilityCertificationAuditStatusCountsDto,
  DisabilityCertificationAuditStatusHistoryDto,
} from '@nuanyi/shared-kernel';
import type { AdminTabCountMap } from '../shared/admin-tabs';
import type { ReviewLogDrawerDetail } from '../shared/review-log-drawer';

export type {
  DisabilityCertificationAuditActionResultDto,
  DisabilityCertificationAuditDetailDto,
  DisabilityCertificationAuditListItemDto,
  DisabilityCertificationAuditListResponseDto,
  DisabilityCertificationAuditLogsDto,
  DisabilityCertificationAuditStatusCountsDto,
  DisabilityCertificationAuditStatusHistoryDto,
  SharedDisabilityCertificationAuditStatus,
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
  materialId?: string;
  materialFileName: string;
  materialMimeType?: string;
  materialFileSizeText?: string;
  materialUploadedAt?: string;
  materialAccessStatus: 'available' | 'pending_api';
  identityProofMaterialId?: string;
  identityProofFileName: string;
  identityProofMimeType?: string;
  identityProofFileSizeText?: string;
  identityProofUploadedAt?: string;
  identityProofAccessStatus: 'available' | 'pending_api';
  submittedChannel: string;
  certificationNote: string;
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
