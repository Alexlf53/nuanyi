import type { CompanyAuthStatus, CompanySize, FileUploadPreparationDto } from '@nuanyi/shared-kernel';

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
  companySize?: CompanySize;
  industry?: CompanyIndustry;
  legalPersonName: string;
  registeredAddress: string;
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
  logoFileRef?: CompanyOnboardingFileRef;
  licenseUploaded: boolean;
  licenseName?: string;
  licenseFileRef?: CompanyOnboardingFileRef;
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
  hasOnboardingSubmission: boolean;
}

// UI modes are page-local display states and must not become shared review statuses.
export type CompanyOnboardingUiMode = 'not_submitted' | 'editing' | 'success' | 'reviewing' | 'rejected' | 'approved';

export interface CompanyOnboardingFileRef {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
}

export interface CompanyOnboardingUploadRef extends CompanyOnboardingFileRef {
  uploadToken: FileUploadPreparationDto['uploadToken'];
  uploadMethod: FileUploadPreparationDto['uploadMethod'];
  uploadUrl: FileUploadPreparationDto['uploadUrl'];
  headers: FileUploadPreparationDto['headers'];
  maxFileSizeBytes: FileUploadPreparationDto['maxFileSizeBytes'];
  allowedMimeTypes: FileUploadPreparationDto['allowedMimeTypes'];
}
