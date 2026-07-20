import type {
  CompanyAuthStatus,
  EnterpriseSession,
  FileAssetPatchDto,
} from '@nuanyi/shared-kernel';

import { resolveEnterpriseApiError } from '../../enterprise-session/enterprise-api-error';
import {
  buildEnterpriseApiHeaders,
  resolveEnterpriseApiUrl,
} from '../../enterprise-session/enterprise-api-transport';

import {
  resolveCompanyOnboardingAuditFlags,
  type CompanyOnboardingAuditFlags,
} from './company-onboarding-audit-flags';
import {
  defaultRegisteredRegion,
  formatRegionPath,
  type AccessibilityTag,
} from './company-onboarding-constants';
import type {
  CompanyOnboardingFormValues,
  CompanyOnboardingReview,
  CompanyOnboardingState,
} from './company-onboarding-model';

export interface CompanyOnboardingFileRef {
  fileId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
}

export interface CompanyOnboardingApiProfile {
  companyId?: string;
  authStatus: CompanyAuthStatus;
  adminMobile?: string;
  enableThirdPartyVerification?: boolean;
  enablePlatformAudit?: boolean;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: CompanyOnboardingFormValues['companyType'];
  industry: CompanyOnboardingFormValues['industry'];
  registeredAddress: string;
  accessibilityTags: AccessibilityTag[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone?: string;
  wechatId?: string;
  contactEmail?: string;
  companyBenefits?: string[];
  companyIntroduction?: string | null;
  mainBusiness?: string | null;
  talentDevelopment?: string | null;
  logoFile?: CompanyOnboardingFileRef | null;
  businessLicenseFile?: CompanyOnboardingFileRef | null;
}

export interface CompanyOnboardingApiAuditProfile extends Partial<CompanyOnboardingApiProfile> {
  auditTaskId?: string;
  authStatus: CompanyAuthStatus;
  company?: CompanyOnboardingApiCompanyProfile;
  submittedAt?: string;
  reviewedAt?: string;
  rejectReason?: string;
  rejectedFields?: CompanyOnboardingReview['rejectedFields'];
}

type CompanyOnboardingApiCompanyProfile = Omit<CompanyOnboardingApiProfile, 'authStatus'>;

interface CompanyOnboardingApiResponse<T> {
  success: boolean;
  data?: T;
  error?: {
    code?: string;
    message?: string;
    details?: unknown;
  };
}

type CompanyOnboardingRequestInit = RequestInit & {
  allowNotFound?: boolean;
  sessionContext: CompanyOnboardingSessionContext;
};

export type CompanyOnboardingApiSubmitInput = Omit<
  CompanyOnboardingApiAuditProfile,
  'companyId' | 'auditTaskId' | 'authStatus' | 'submittedAt' | 'reviewedAt' | 'rejectReason' | 'rejectedFields'
> & {
  logoFilePatch?: FileAssetPatchDto;
  businessLicenseFilePatch?: FileAssetPatchDto;
};

const companyOnboardingEndpoint = '/enterprise/company/onboarding';
const companyProfileEndpoint = '/enterprise/company/profile';

export interface CompanyOnboardingSessionContext {
  companyId: string;
  accountId: string;
  adminMobile: string;
}

export function createCompanyOnboardingSessionContext(session: EnterpriseSession): CompanyOnboardingSessionContext {
  return {
    companyId: session.company.id,
    accountId: session.account.id,
    adminMobile: session.account.phone,
  };
}

// Keep UI field names local and map them to integration contract names in the adapter.
export function toCompanyOnboardingApiSubmitInput(
  values: CompanyOnboardingFormValues,
  sessionContext: CompanyOnboardingSessionContext,
  previousValues?: CompanyOnboardingFormValues,
): CompanyOnboardingApiSubmitInput {
  return {
    adminMobile: sessionContext.adminMobile,
    companyName: values.companyName,
    companyShortName: values.shortName,
    unifiedSocialCreditCode: values.creditCode,
    legalPersonName: values.legalPersonName,
    companyNature: values.companyType,
    industry: values.industry,
    registeredAddress: formatRegisteredAddress(values.registeredRegion, values.address),
    accessibilityTags: values.accessibilityTags,
    recruitmentContactName: values.recruitmentContact,
    recruitmentContactMobile: values.recruitmentContactPhone,
    landlinePhone: values.landlinePhone || undefined,
    wechatId: values.wechatId || undefined,
    contactEmail: values.contactEmail || undefined,
    logoFile: undefined,
    businessLicenseFile: undefined,
    logoFilePatch: toFileAssetPatch(
      values.logoUploaded,
      values.logoFileRef,
      previousValues?.logoUploaded,
      previousValues?.logoFileRef,
    ),
    businessLicenseFilePatch: toFileAssetPatch(
      values.licenseUploaded,
      values.licenseFileRef,
      previousValues?.licenseUploaded,
      previousValues?.licenseFileRef,
    ),
  };
}

function toFileAssetPatch(
  uploaded: boolean,
  file: CompanyOnboardingFormValues['logoFileRef'],
  previousUploaded: boolean | undefined,
  previousFile: CompanyOnboardingFormValues['logoFileRef'] | undefined,
): FileAssetPatchDto | undefined {
  if (previousUploaded === undefined) {
    return uploaded && file ? { action: 'replace', file } : undefined;
  }

  if (!uploaded) {
    return previousUploaded ? { action: 'clear' } : undefined;
  }

  if (!file || !previousFile || file.fileId !== previousFile.fileId) {
    return file ? { action: 'replace', file } : undefined;
  }

  return undefined;
}

export function fromCompanyOnboardingApiProfile(profile: CompanyOnboardingApiAuditProfile): CompanyOnboardingState {
  const companyProfile = normalizeCompanyOnboardingApiProfile(profile);

  return {
    formValues: {
      companyName: companyProfile.companyName ?? '',
      shortName: companyProfile.companyShortName ?? '',
      creditCode: companyProfile.unifiedSocialCreditCode ?? '',
      companyType: companyProfile.companyNature,
      industry: companyProfile.industry,
      legalPersonName: companyProfile.legalPersonName ?? '',
      registeredRegion: parseRegisteredRegion(companyProfile.registeredAddress),
      address: parseDetailedAddress(companyProfile.registeredAddress),
      recruitmentContact: companyProfile.recruitmentContactName ?? '',
      recruitmentContactPhone: companyProfile.recruitmentContactMobile ?? '',
      landlinePhone: companyProfile.landlinePhone ?? '',
      wechatId: companyProfile.wechatId ?? '',
      contactEmail: companyProfile.contactEmail ?? '',
      accessibilityTags: companyProfile.accessibilityTags ?? [],
      logoUploaded: Boolean(companyProfile.logoFile),
      logoFileName: companyProfile.logoFile?.fileName,
      logoFileRef: companyProfile.logoFile
        ? toCompanyOnboardingUploadRef(companyProfile.logoFile)
        : undefined,
      licenseUploaded: Boolean(companyProfile.businessLicenseFile),
      licenseName: companyProfile.businessLicenseFile?.fileName,
      licenseFileRef: companyProfile.businessLicenseFile
        ? toCompanyOnboardingUploadRef(companyProfile.businessLicenseFile)
        : undefined,
    },
    review: {
      status: profile.authStatus,
      submittedAt: formatCompanyOnboardingTime(profile.submittedAt),
      reviewedAt: formatCompanyOnboardingTime(profile.reviewedAt),
      rejectReason: profile.rejectReason,
      rejectedFields: profile.rejectedFields,
    },
    auditFlags: resolveCompanyOnboardingAuditFlags(readCompanyOnboardingAuditFlags(profile)),
  };
}

function toCompanyOnboardingUploadRef(file: CompanyOnboardingFileRef) {
  if (!file.fileId || !file.fileName || !file.fileUrl) {
    throw new Error('公司文件资料返回不完整，请刷新后重试');
  }

  return {
    fileId: file.fileId,
    fileName: file.fileName,
    fileUrl: file.fileUrl,
    mimeType: file.mimeType,
    fileSize: file.fileSize,
    uploadToken: '',
    uploadUrl: '',
  };
}

function readCompanyOnboardingAuditFlags(profile: CompanyOnboardingApiAuditProfile): Partial<CompanyOnboardingAuditFlags> {
  return {
    enableThirdPartyVerification: profile.enableThirdPartyVerification ?? profile.company?.enableThirdPartyVerification,
    enablePlatformAudit: profile.enablePlatformAudit ?? profile.company?.enablePlatformAudit,
  };
}

function formatRegisteredAddress(region: string[] | undefined, detailAddress: string): string {
  const regionText = formatRegionPath(region);
  return `${regionText}${detailAddress}`.trim();
}

function parseRegisteredRegion(value: string | undefined): string[] {
  if (!value) {
    return [];
  }

  if (value.startsWith('浙江省杭州市西湖区')) {
    return [...defaultRegisteredRegion];
  }

  return [];
}

function parseDetailedAddress(value: string | undefined): string {
  if (!value) {
    return '';
  }

  return value.replace(/^浙江省杭州市西湖区/, '');
}

function formatCompanyOnboardingTime(value: string | undefined): string | undefined {
  if (!value) {
    return undefined;
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return value;
  }

  const pad = (part: number) => String(part).padStart(2, '0');
  return [
    date.getFullYear(),
    pad(date.getMonth() + 1),
    pad(date.getDate()),
  ].join('-') + ` ${pad(date.getHours())}:${pad(date.getMinutes())}:${pad(date.getSeconds())}`;
}

export async function getCurrentCompanyOnboarding(
  sessionContext: CompanyOnboardingSessionContext,
): Promise<CompanyOnboardingState | null> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile | null>(getCompanyOnboardingEndpoint(), {
    allowNotFound: true,
    cache: 'no-store',
    sessionContext,
  });
  return profile ? fromCompanyOnboardingApiProfile(profile) : null;
}

export async function getCurrentCompanyProfile(
  sessionContext: CompanyOnboardingSessionContext,
): Promise<CompanyOnboardingState | null> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile | null>(getCompanyProfileEndpoint(), {
    allowNotFound: true,
    cache: 'no-store',
    sessionContext,
  });
  return profile ? fromCompanyOnboardingApiProfile(profile) : null;
}

export async function getCompanyBenefits(
  sessionContext: CompanyOnboardingSessionContext,
): Promise<string[]> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile | null>(getCompanyProfileEndpoint(), {
    allowNotFound: true,
    cache: 'no-store',
    sessionContext,
  });

  return profile ? normalizeCompanyOnboardingApiProfile(profile).companyBenefits ?? [] : [];
}

export async function saveCompanyBenefits(
  companyBenefits: string[],
  sessionContext: CompanyOnboardingSessionContext,
): Promise<string[]> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile>(companyProfileEndpoint, {
    method: 'PUT',
    body: JSON.stringify({ companyBenefits }),
    sessionContext,
  });

  return normalizeCompanyOnboardingApiProfile(profile).companyBenefits ?? [];
}

export async function getCompanyIntroduction(
  sessionContext: CompanyOnboardingSessionContext,
): Promise<string> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile | null>(getCompanyProfileEndpoint(), {
    allowNotFound: true,
    cache: 'no-store',
    sessionContext,
  });

  return profile ? normalizeCompanyOnboardingApiProfile(profile).companyIntroduction ?? '' : '';
}

export async function saveCompanyIntroduction(
  companyIntroduction: string,
  sessionContext: CompanyOnboardingSessionContext,
): Promise<string> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile>(companyProfileEndpoint, {
    method: 'PUT',
    body: JSON.stringify({ companyIntroduction }),
    sessionContext,
  });

  return normalizeCompanyOnboardingApiProfile(profile).companyIntroduction ?? '';
}

export async function getCompanyBusiness(
  sessionContext: CompanyOnboardingSessionContext,
): Promise<string> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile | null>(getCompanyProfileEndpoint(), {
    allowNotFound: true,
    cache: 'no-store',
    sessionContext,
  });

  return profile ? normalizeCompanyOnboardingApiProfile(profile).mainBusiness ?? '' : '';
}

export async function saveCompanyBusiness(
  mainBusiness: string,
  sessionContext: CompanyOnboardingSessionContext,
): Promise<string> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile>(companyProfileEndpoint, {
    method: 'PUT',
    body: JSON.stringify({ mainBusiness }),
    sessionContext,
  });

  return normalizeCompanyOnboardingApiProfile(profile).mainBusiness ?? '';
}

export async function getCompanyTalentDevelopment(
  sessionContext: CompanyOnboardingSessionContext,
): Promise<string> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile | null>(getCompanyProfileEndpoint(), {
    allowNotFound: true,
    cache: 'no-store',
    sessionContext,
  });

  return profile ? normalizeCompanyOnboardingApiProfile(profile).talentDevelopment ?? '' : '';
}

export async function saveCompanyTalentDevelopment(
  talentDevelopment: string,
  sessionContext: CompanyOnboardingSessionContext,
): Promise<string> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile>(companyProfileEndpoint, {
    method: 'PUT',
    body: JSON.stringify({ talentDevelopment }),
    sessionContext,
  });

  return normalizeCompanyOnboardingApiProfile(profile).talentDevelopment ?? '';
}

export function getCompanyProfileLogoUrl(state: CompanyOnboardingState | null): string | undefined {
  return state?.formValues.logoFileRef?.fileUrl;
}

export async function submitCompanyOnboarding(
  input: CompanyOnboardingApiSubmitInput,
  sessionContext: CompanyOnboardingSessionContext,
): Promise<CompanyOnboardingState> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile>(companyOnboardingEndpoint, {
    method: 'PUT',
    body: JSON.stringify(input),
    sessionContext,
  });
  return fromCompanyOnboardingApiProfile(profile);
}

export async function saveCompanyProfile(
  input: CompanyOnboardingApiSubmitInput,
  sessionContext: CompanyOnboardingSessionContext,
): Promise<CompanyOnboardingState> {
  const profile = await requestCompanyOnboarding<CompanyOnboardingApiAuditProfile>(companyProfileEndpoint, {
    method: 'PUT',
    body: JSON.stringify(input),
    sessionContext,
  });
  return fromCompanyOnboardingApiProfile(profile);
}

function normalizeCompanyOnboardingApiProfile(
  profile: CompanyOnboardingApiAuditProfile,
): Partial<CompanyOnboardingApiCompanyProfile> {
  // Normalize both wrapped and legacy flat profiles into the page form model.
  return profile.company ?? profile;
}

function getCompanyOnboardingEndpoint(): string {
  return `${companyOnboardingEndpoint}?_=${Date.now()}`;
}

function getCompanyProfileEndpoint(): string {
  return `${companyProfileEndpoint}?_=${Date.now()}`;
}

async function requestCompanyOnboarding<T>(
  path: string,
  init: CompanyOnboardingRequestInit,
): Promise<T> {
  // Pages must use this adapter boundary instead of issuing onboarding requests directly.
  const { allowNotFound, sessionContext, ...requestInit } = init;
  const response = await fetch(resolveEnterpriseApiUrl(path), {
    ...requestInit,
    headers: buildEnterpriseApiHeaders(requestInit.headers, sessionContext),
  });

  if (allowNotFound && response.status === 404) {
    return null as T;
  }

  if (!response.ok) {
    throw await resolveEnterpriseApiError(response, '公司认证暂不可用，请稍后重试。');
  }

  const payload = await response.json() as CompanyOnboardingApiResponse<T>;

  if (!payload.success) {
    throw new Error(toReadableCompanyOnboardingApiError(payload.error?.message ?? '公司认证暂不可用，请稍后重试'));
  }

  if (payload.data === undefined) {
    throw new Error('公司认证暂不可用，请稍后重试');
  }

  return payload.data;
}

function toReadableCompanyOnboardingApiError(message: string): string {
  const trimmedMessage = message.trim();
  const normalizedMessage = message.toLowerCase();

  if (message.includes('unifiedSocialCreditCode')) {
    return '统一社会信用代码需为18位英文或数字';
  }

  if (message.includes('recruitmentContactMobile') && message.includes('invalid')) {
    return '招聘联系人手机号格式不正确';
  }

  if (
    normalizedMessage.includes('unauthorized')
    || normalizedMessage.includes('forbidden')
    || message.includes('401')
    || message.includes('403')
    || message.includes('登录态')
  ) {
    return '请重新登录后再试';
  }

  if (
    normalizedMessage.includes('internal server error')
    || normalizedMessage.includes('failed to fetch')
    || normalizedMessage.includes('request failed')
    || normalizedMessage.includes('request error')
    || normalizedMessage.includes('response status')
    || message.includes('500')
    || message.includes('status')
    || message.includes('接口')
    || /\b\d{3}\b/.test(trimmedMessage)
  ) {
    return '公司认证暂不可用，请稍后重试';
  }

  return trimmedMessage || '公司认证暂不可用，请稍后重试';
}
