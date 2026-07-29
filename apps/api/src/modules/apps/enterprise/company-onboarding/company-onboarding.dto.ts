import type {
  DevMaterialUploadPreparationDto,
  FileReadDto,
} from '@nuanyi/shared-kernel';

export type CompanyOnboardingFilePatchDto =
  | { action: 'clear' }
  | { action: 'replace'; file: FileReadDto; uploadToken: string };

export interface SubmitCompanyOnboardingRequestDto {
  companyId?: string;
  companyName: string;
  companyShortName?: string | null;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: string;
  companySize?: string;
  industry: string;
  registeredAddress: string;
  accessibilityTags?: string[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  wechatId?: string;
  contactEmail?: string;
  companyBenefits?: string[];
  companyIntroduction?: string;
  mainBusiness?: string;
  talentDevelopment?: string;
  logoFile?: FileReadDto | null;
  businessLicenseFile: FileReadDto | null;
  logoFilePatch?: CompanyOnboardingFilePatchDto;
  businessLicenseFilePatch?: CompanyOnboardingFilePatchDto;
}

export type SaveEnterpriseCompanyProfileRequestDto = Partial<
  Omit<SubmitCompanyOnboardingRequestDto, 'logoFile' | 'businessLicenseFile'>
> & {
  logoFile?: FileReadDto;
  businessLicenseFile?: FileReadDto;
  logoFilePatch?: CompanyOnboardingFilePatchDto;
  businessLicenseFilePatch?: CompanyOnboardingFilePatchDto;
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
    companyShortName: string | null;
    unifiedSocialCreditCode: string;
    legalPersonName: string;
    companyNature: string;
    companySize?: string;
    industry: string;
    registeredAddress: string;
    accessibilityTags: string[];
    recruitmentContactName: string;
    recruitmentContactMobile: string;
    landlinePhone: string | null;
    wechatId: string | null;
    contactEmail: string | null;
    companyBenefits: string[];
    companyIntroduction: string | null;
    mainBusiness: string | null;
    talentDevelopment: string | null;
    logoFile: FileReadDto | null;
    businessLicenseFile: FileReadDto | null;
  };
}

export interface EnterpriseCompanyProfileDto {
  auditTaskId?: string;
  auditType?: 'company_onboarding';
  authStatus: string;
  rejectReason?: string | null;
  submittedAt?: string;
  reviewedAt?: string | null;
  company: EnterpriseCompanyOnboardingDto['company'];
}

export interface PrepareEnterpriseCompanyFileUploadRequestDto {
  fileName?: string;
  mimeType?: string;
  fileSize?: number;
}

export type PrepareEnterpriseCompanyFileUploadResultDto = DevMaterialUploadPreparationDto;
