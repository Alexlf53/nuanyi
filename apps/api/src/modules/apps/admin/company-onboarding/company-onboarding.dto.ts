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
  companyShortName: string;
  unifiedSocialCreditCode: string;
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone: string | null;
  submittedAt: string;
  latestUpdatedAt: string;
  auditHistoryCount?: number;
  operationLogCount?: number;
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
    companyShortName: string;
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
    businessLicenseFile: FileAssetDto;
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

export interface AdminAuditTaskLogEntryDto {
  operation: '企业提交审核' | '平台审核通过' | '平台审核驳回';
  time: string;
  remark: string | null;
}

export interface AdminAuditTaskLogsDto {
  profile: {
    adminMobile: string;
    unifiedSocialCreditCode: string;
    companyName: string;
    companyShortName: string;
    landlinePhone: string | null;
  };
  logs: AdminAuditTaskLogEntryDto[];
  pagination: PageMetaDto;
}
