import type {
  CompanyAuthStatus,
  CompanySize,
  EnterpriseSession,
} from '@nuanyi/shared-kernel';

import {
  requestEnterpriseApi,
} from '../../enterprise-session/enterprise-api-transport';
import { EnterpriseApiError } from '../../enterprise-session/enterprise-api-error';

import {
  resolveCompanyOnboardingAuditFlags,
  type CompanyOnboardingAuditFlags,
} from './company-onboarding-audit-flags';
import type { AccessibilityTag } from './company-onboarding-constants';
import type {
  CompanyOnboardingFormValues,
  CompanyOnboardingReview,
  CompanyOnboardingState,
  CompanyOnboardingUploadRef,
} from './company-onboarding-model';

type CompanyOnboardingFilePatchDto =
  | { action: 'clear' }
  | { action: 'replace'; file: CompanyOnboardingFileRef; uploadToken: string };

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
  companyShortName: string | null;
  unifiedSocialCreditCode: string;
  legalPersonName: string;
  companyNature: CompanyOnboardingFormValues['companyType'];
  companySize?: CompanySize;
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

type CompanyOnboardingNotFoundRequestInit = CompanyOnboardingRequestInit & {
  allowNotFound: true;
};

export type CompanyOnboardingApiSubmitInput = Omit<
  CompanyOnboardingApiAuditProfile,
  'companyId' | 'auditTaskId' | 'authStatus' | 'submittedAt' | 'reviewedAt' | 'rejectReason' | 'rejectedFields'
> & {
  logoFilePatch?: CompanyOnboardingFilePatchDto;
  businessLicenseFilePatch?: CompanyOnboardingFilePatchDto;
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
    companyShortName: values.shortName.trim() || null,
    unifiedSocialCreditCode: values.creditCode,
    legalPersonName: values.legalPersonName,
    companyNature: values.companyType,
    companySize: values.companySize,
    industry: values.industry,
    registeredAddress: values.registeredAddress.trim(),
    accessibilityTags: values.accessibilityTags,
    recruitmentContactName: values.recruitmentContact,
    recruitmentContactMobile: values.recruitmentContactPhone,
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
): CompanyOnboardingFilePatchDto | undefined {
  if (previousUploaded === undefined) {
    return uploaded && file && hasUploadToken(file)
      ? { action: 'replace', file: toCompanyFileReference(file), uploadToken: file.uploadToken }
      : undefined;
  }

  if (!uploaded) {
    return previousUploaded ? { action: 'clear' } : undefined;
  }

  if (!file || !previousFile || file.fileId !== previousFile.fileId) {
    return file && hasUploadToken(file)
      ? { action: 'replace', file: toCompanyFileReference(file), uploadToken: file.uploadToken }
      : undefined;
  }

  return undefined;
}

function hasUploadToken(file: CompanyOnboardingFormValues['logoFileRef']): file is CompanyOnboardingUploadRef {
  return Boolean(file && 'uploadToken' in file && typeof file.uploadToken === 'string');
}

function toCompanyFileReference(file: CompanyOnboardingUploadRef): CompanyOnboardingFileRef {
  return {
    fileId: file.fileId,
    fileName: file.fileName,
    fileUrl: file.fileUrl,
    mimeType: file.mimeType,
    fileSize: file.fileSize,
  };
}

export function fromCompanyOnboardingApiProfile(profile: CompanyOnboardingApiAuditProfile): CompanyOnboardingState {
  const companyProfile = normalizeCompanyOnboardingApiProfile(profile);

  return {
    formValues: {
      companyName: companyProfile.companyName ?? '',
      shortName: companyProfile.companyShortName ?? '',
      creditCode: companyProfile.unifiedSocialCreditCode ?? '',
      companyType: companyProfile.companyNature,
      companySize: companyProfile.companySize,
      industry: companyProfile.industry,
      legalPersonName: companyProfile.legalPersonName ?? '',
      registeredAddress: companyProfile.registeredAddress ?? '',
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
      logoFileRef: companyProfile.logoFile ?? undefined,
      licenseUploaded: Boolean(companyProfile.businessLicenseFile),
      licenseName: companyProfile.businessLicenseFile?.fileName,
      licenseFileRef: companyProfile.businessLicenseFile ?? undefined,
    },
    review: {
      status: profile.authStatus,
      submittedAt: formatCompanyOnboardingTime(profile.submittedAt),
      reviewedAt: formatCompanyOnboardingTime(profile.reviewedAt),
      rejectReason: profile.rejectReason,
      rejectedFields: profile.rejectedFields,
    },
    auditFlags: resolveCompanyOnboardingAuditFlags(readCompanyOnboardingAuditFlags(profile)),
    hasOnboardingSubmission: Boolean(profile.auditTaskId),
  };
}

function readCompanyOnboardingAuditFlags(profile: CompanyOnboardingApiAuditProfile): Partial<CompanyOnboardingAuditFlags> {
  return {
    enableThirdPartyVerification: profile.enableThirdPartyVerification ?? profile.company?.enableThirdPartyVerification,
    enablePlatformAudit: profile.enablePlatformAudit ?? profile.company?.enablePlatformAudit,
  };
}

export function parseRegisteredRegion(value: string | undefined): string[] {
  if (!value) {
    return [];
  }

  const municipality = value.match(/^(北京市|天津市|上海市|重庆市)(.+?(?:区|县|市))/);
  if (municipality) {
    return [municipality[1], municipality[1], municipality[2]];
  }
  const matched = value.match(/^(.+?(?:省|自治区|特别行政区))(.+?(?:自治州|市|盟))(.+?(?:区|县|市))/);
  return matched ? [matched[1], matched[2], matched[3]] : [];
}

export function parseDetailedAddress(value: string | undefined): string {
  if (!value) {
    return '';
  }

  const region = parseRegisteredRegion(value);
  return region.length ? value.slice(region.join('').length) : value;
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

function requestCompanyOnboarding<T>(
  path: string,
  init: CompanyOnboardingNotFoundRequestInit,
): Promise<T | null>;
function requestCompanyOnboarding<T>(
  path: string,
  init: CompanyOnboardingRequestInit,
): Promise<T>;
async function requestCompanyOnboarding<T>(
  path: string,
  init: CompanyOnboardingRequestInit,
): Promise<T | null> {
  // Pages must use this adapter boundary instead of issuing onboarding requests directly.
  const { allowNotFound, sessionContext, ...requestInit } = init;
  let payload: CompanyOnboardingApiResponse<T>;
  try {
    payload = await requestEnterpriseApi<T>(path, {
      ...requestInit,
      sessionContext,
      fallbackMessage: '公司认证暂不可用，请稍后重试。',
    });
  } catch (error) {
    if (allowNotFound && error instanceof EnterpriseApiError && error.status === 404) {
      return null;
    }
    throw error;
  }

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
