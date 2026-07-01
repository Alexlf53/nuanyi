import type { CompanyAuthStatus } from '@nuanyi/shared-kernel';

import type { CompanyOnboardingAuditFlags } from './company-onboarding-audit-flags';

import type {
  AccessibilityTag,
  CompanyIndustry,
  CompanyNature,
} from './company-onboarding-constants';

export interface CompanyOnboardingFormValues {
  companyName: string;
  shortName: string;
  creditCode: string;
  companyType?: CompanyNature;
  industry?: CompanyIndustry;
  legalPersonName: string;
  registeredRegion: string[];
  address: string;
  recruitmentContact: string;
  recruitmentContactPhone: string;
  landlinePhone: string;
  wechatId: string;
  contactEmail: string;
  accessibilityTags: AccessibilityTag[];
  logoUploaded: boolean;
  logoFileName?: string;
  licenseUploaded: boolean;
  licenseName?: string;
}

export interface CompanyOnboardingReview {
  status: CompanyAuthStatus;
  submittedAt?: string;
  reviewedAt?: string;
  rejectReason?: string;
  rejectedFields?: Array<keyof Pick<CompanyOnboardingFormValues, 'companyName' | 'creditCode' | 'registeredRegion' | 'address'>>;
}

export interface CompanyOnboardingState {
  formValues: CompanyOnboardingFormValues;
  review: CompanyOnboardingReview;
  auditFlags: CompanyOnboardingAuditFlags;
}

// 未提交和提交成功页不是共享审核状态，只是企业端单页 mock 的 UI mode；真实接入后应由 API 返回是否存在入驻申请来决定。
export type CompanyOnboardingUiMode = 'not_submitted' | 'editing' | 'success' | 'reviewing' | 'rejected' | 'approved';
