import type { FileAssetPatchDto } from '@nuanyi/shared-kernel';
import { FileAssetDto } from '../../../domain/company-onboarding/company-onboarding.contracts';
import { DevMaterialUploadPreparation } from '../../../foundation/files/material-access';

export interface SubmitCompanyOnboardingRequestDto {
  companyId?: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: string;
  industry: string;
  registeredAddress: string;
  accessibilityTags?: string[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  wechatId?: string;
  contactEmail?: string;
  logoFile?: FileAssetDto | null;
  businessLicenseFile: FileAssetDto | null;
}

export type SaveEnterpriseCompanyProfileRequestDto = Partial<
  Omit<SubmitCompanyOnboardingRequestDto, 'logoFile' | 'businessLicenseFile'>
> & {
  logoFile?: FileAssetDto;
  businessLicenseFile?: FileAssetDto;
  logoFilePatch?: FileAssetPatchDto;
  businessLicenseFilePatch?: FileAssetPatchDto;
};

export interface EnterpriseCompanyOnboardingDto {
  auditTaskId: string;
  auditType: 'company_onboarding';
  authStatus: string;
  rejectReason: string | null;
  submittedAt: string;
  reviewedAt: string | null;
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
    businessLicenseFile: FileAssetDto | null;
  };
}

export type EnterpriseCompanyProfileDto = EnterpriseCompanyOnboardingDto;

export interface PrepareEnterpriseCompanyFileUploadRequestDto {
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
}

export type PrepareEnterpriseCompanyFileUploadResultDto = DevMaterialUploadPreparation;
