import {
  type CompanyOnboardingAuditLogEntryDto,
  type CompanyOnboardingAuditLogsDto,
  type CompanyOnboardingLogOperation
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

export const companyNatureOptions = [
  '民营企业',
  '国有企业',
  '外资企业',
  '中外合资',
  '上市公司',
  '事业单位',
  '社会组织',
  '个体工商户',
  '其他'
] as const;

export type CompanyNature = (typeof companyNatureOptions)[number];

export const companyIndustryOptions = [
  '互联网/软件/信息技术',
  '电子/通信/半导体',
  '制造业',
  '贸易/批发/零售',
  '物流/仓储/运输',
  '金融',
  '房地产/建筑/物业',
  '教育培训',
  '医疗健康',
  '生活服务',
  '餐饮/酒店/旅游',
  '文化传媒/广告',
  '专业服务',
  '能源/环保',
  '政府/公共事业',
  '农林牧渔',
  '其他'
] as const;

export type CompanyIndustry = (typeof companyIndustryOptions)[number];

export const accessibilityTagOptions = [
  '可远程',
  '无障碍办公',
  '接受听障',
  '弹性通勤',
  '读屏软件友好'
] as const;

export type AccessibilityTag = (typeof accessibilityTagOptions)[number];

export interface FileAssetDto {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
}

export interface SubmitCompanyOnboardingInput {
  companyId: string;
  adminMobile: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: CompanyNature;
  industry: CompanyIndustry;
  registeredAddress: string;
  accessibilityTags: AccessibilityTag[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  wechatId?: string;
  contactEmail?: string;
  logoFile?: FileAssetDto;
  businessLicenseFile: FileAssetDto;
}

export interface CompanyOnboardingCompanySnapshot {
  companyId: string;
  adminMobile: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: CompanyNature;
  industry: CompanyIndustry;
  registeredAddress: string;
  accessibilityTags: AccessibilityTag[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone: string | null;
  wechatId: string | null;
  contactEmail: string | null;
  logoFile: FileAssetDto | null;
  businessLicenseFile: FileAssetDto;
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
