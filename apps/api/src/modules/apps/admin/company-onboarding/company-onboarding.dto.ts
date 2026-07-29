import {
  type AdminCompanyOnboardingAuditListQueryDto,
  type AdminCompanyOnboardingAuditStatusCountsDto,
  type CompanyOnboardingAuditLogEntryDto,
  type CompanyOnboardingAuditLogsDto
} from '@nuanyi/shared-kernel';
import { FileAssetDto } from '../../../domain/company-onboarding/company-onboarding.contracts';
import { PageMetaDto } from '../../../../common/dto/pagination.dto';

export interface AdminAuditTaskListItemDto {
  auditTaskId: string;
  auditType: 'company_onboarding';
  status: string;
  authStatus?: string;
  uniqueKey: string;
  companyId: string;
  adminMobile: string;
  companyName: string;
  companyShortName: string | null;
  unifiedSocialCreditCode: string;
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone: string | null;
  logoFile?: AdminAuditTaskLogoFileDto;
  submittedAt: string;
  latestUpdatedAt: string;
  auditHistoryCount?: number;
  operationLogCount?: number;
}

export interface AdminAuditTaskLogoFileDto {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
}

export type AdminCompanyOnboardingListQueryDto = AdminCompanyOnboardingAuditListQueryDto;

export interface AdminCompanyOnboardingListResponseDto {
  items: AdminAuditTaskListItemDto[];
  pagination: PageMetaDto & { hasMore: boolean };
  statusCounts: AdminCompanyOnboardingAuditStatusCountsDto;
}

export interface AdminAuditTaskDetailDto extends AdminAuditTaskListItemDto {
  authStatus: string;
  rejectReason: string | null;
  reviewedAt: string | null;
  reviewerId: string | null;
  company: {
    companyId: string;
    adminMobile: string;
    companyName: string;
    companyShortName: string | null;
    unifiedSocialCreditCode: string;
    legalPersonName: string;
    companyNature: string;
    industry: string;
    registeredAddress: string;
    accessibilityTags: string[];
    recruitmentContactName: string;
    recruitmentContactMobile: string;
    landlinePhone: string | null;
    wechatId: string | null;
    contactEmail: string | null;
    logoFile: FileAssetDto | null;
    businessLicenseFile: FileAssetDto | null;
  };
  auditHistoryCount: number;
  operationLogCount: number;
}

export interface ReviewAuditTaskRequestDto {
  result: 'approved' | 'rejected';
  rejectReason?: string;
  reviewerId?: string;
}

export interface AuditReviewResultDto {
  auditTaskId: string;
  auditType: 'company_onboarding';
  result: 'approved' | 'rejected';
  authStatus: string;
  rejectReason: string | null;
  reviewedAt: string | null;
  reviewerId: string | null;
  auditHistoryCount: number;
  operationLogCount: number;
}

export type AdminAuditTaskLogEntryDto = CompanyOnboardingAuditLogEntryDto;

export interface AdminAuditTaskLogsDto {
  profile: CompanyOnboardingAuditLogsDto['profile'];
  logs: AdminAuditTaskLogEntryDto[];
  pagination: PageMetaDto;
}
