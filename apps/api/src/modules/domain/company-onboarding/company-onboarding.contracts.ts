import {
  type CompanyIndustry,
  type CompanyOnboardingAuditLogEntryDto,
  type CompanyOnboardingAuditLogsDto,
  type CompanyOnboardingLogOperation,
  type CompanyNature,
  type CompanySize,
  type FileAssetDto as SharedFileAssetDto,
  companyIndustryOptions,
  companyNatureOptions,
  companySizeOptions
} from '@nuanyi/shared-kernel';

export const CompanyOnboardingAuditType = 'company_onboarding';

export type CompanyOnboardingAuditType = typeof CompanyOnboardingAuditType;

export type CompanyOnboardingAuthStatus =
  | 'third_party_pending'
  | 'third_party_failed'
  | 'platform_pending'
  | 'approved'
  | 'rejected';

export type CompanyOnboardingReviewResult = 'approved' | 'rejected';

export interface CompanyOnboardingAuditConfig {
  enableThirdPartyVerification: boolean;
  enablePlatformAudit: boolean;
}

export const defaultCompanyOnboardingAuditConfig: CompanyOnboardingAuditConfig = {
  enableThirdPartyVerification: false,
  enablePlatformAudit: true
};

export { companyIndustryOptions, companyNatureOptions, companySizeOptions };
export type { CompanyIndustry, CompanyNature, CompanySize };

export const accessibilityTagOptions = [
  '可远程',
  '无障碍办公',
  '接受听障',
  '弹性通勤',
  '读屏软件友好'
] as const;

export type AccessibilityTag = (typeof accessibilityTagOptions)[number];

export type FileAssetDto = SharedFileAssetDto;

export interface SubmitCompanyOnboardingInput {
  companyId: string;
  adminMobile: string;
  companyName: string;
  companyShortName?: string | null;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: CompanyNature;
  companySize?: CompanySize;
  industry: CompanyIndustry;
  registeredAddress: string;
  accessibilityTags: AccessibilityTag[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  wechatId?: string;
  contactEmail?: string;
  companyBenefits?: string[];
  companyIntroduction?: string;
  mainBusiness?: string;
  talentDevelopment?: string;
  logoFile?: FileAssetDto | null;
  businessLicenseFile: FileAssetDto | null;
}

export interface CompanyOnboardingCompanySnapshot {
  companyId: string;
  adminMobile: string;
  companyName: string;
  companyShortName: string | null;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: CompanyNature;
  companySize?: CompanySize;
  industry: CompanyIndustry;
  registeredAddress: string;
  accessibilityTags: AccessibilityTag[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone: string | null;
  wechatId: string | null;
  contactEmail: string | null;
  companyBenefits: string[];
  companyIntroduction: string | null;
  mainBusiness: string | null;
  talentDevelopment: string | null;
  logoFile: FileAssetDto | null;
  businessLicenseFile: FileAssetDto | null;
}

export interface CompanyOnboardingAuditTask {
  auditTaskId: string;
  auditType: CompanyOnboardingAuditType;
  company: CompanyOnboardingCompanySnapshot;
  authStatus: CompanyOnboardingAuthStatus;
  status: CompanyOnboardingAuthStatus;
  rejectReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
  latestUpdatedAt: string;
  uniqueKey: string;
  reviewerId: string | null;
}

export interface CompanyOnboardingAdminListQuery {
  keyword?: string;
  status?: CompanyOnboardingAuthStatus;
  submittedAtFrom?: string;
  submittedAtTo?: string;
  page: number;
  pageSize: number;
}

export interface CompanyOnboardingAdminListResult {
  items: CompanyOnboardingAdminListItem[];
  totalItems: number;
  statusCounts: Record<CompanyOnboardingAuthStatus, number>;
}

export interface CompanyOnboardingAdminListItem {
  task: CompanyOnboardingAuditTask;
  auditHistoryCount: number;
  operationLogCount: number;
}

export interface CompanyOnboardingAuditTaskCounts {
  auditHistoryCount: number;
  operationLogCount: number;
}

export const CompanyOnboardingLogOperations = {
  Submit: '企业提交审核',
  ThirdPartyPassed: '第三方认证通过',
  ThirdPartyFailed: '第三方认证失败',
  Approve: '平台审核通过',
  Reject: '平台审核驳回'
} as const satisfies Record<string, CompanyOnboardingLogOperation>;

export interface CompanyOnboardingAuditHistoryEntry {
  auditTaskId: string;
  uniqueKey: string;
  operation: CompanyOnboardingLogOperation;
  fromStatus: CompanyOnboardingAuthStatus | null;
  toStatus: CompanyOnboardingAuthStatus;
  operatorId: string | null;
  reason: string | null;
  createdAt: string;
}

export interface CompanyOnboardingOperationLogEntry {
  auditTaskId: string;
  action: 'submit' | 'third_party_result' | 'review';
  operatorId: string | null;
  createdAt: string;
}

export interface ReviewCompanyOnboardingInput {
  auditTaskId: string;
  result: CompanyOnboardingReviewResult;
  rejectReason?: string;
  reviewerId?: string;
}

export type ThirdPartyCompanyOnboardingResult = 'passed' | 'failed';

export interface ApplyThirdPartyCompanyOnboardingResultInput {
  auditTaskId: string;
  result: ThirdPartyCompanyOnboardingResult;
  reason?: string;
  config?: CompanyOnboardingAuditConfig;
}

export interface CompanyOnboardingAuditLogsQuery {
  page?: number;
  pageSize?: number;
}

export type CompanyOnboardingAuditLogDto = CompanyOnboardingAuditLogEntryDto;
export type CompanyOnboardingAuditLogsResult = Omit<CompanyOnboardingAuditLogsDto, 'pagination'>;
