import { CompanyAuthStatus, type StatusTone } from '@nuanyi/shared-kernel';

import {
  getCompanyOnboardingReviewStatusForDisplay,
  type CompanyOnboardingAuditFlags,
} from './company-onboarding-audit-flags';
import {
  emptyCompanyOnboardingFormValues,
  recognizedLicenseFields,
} from './company-onboarding-constants';
import type {
  CompanyOnboardingFormValues,
  CompanyOnboardingReview,
  CompanyOnboardingUiMode,
} from './company-onboarding-model';

export function getEditableInitialValues(
  values: CompanyOnboardingFormValues,
  licenseUploaded: boolean,
  logoUploaded: boolean,
  licenseFields = recognizedLicenseFields,
): CompanyOnboardingFormValues {
  const hasSubmittedValues = hasAnyCompanyOnboardingValue(values);

  if (!licenseUploaded && !hasSubmittedValues) {
    return {
      ...emptyCompanyOnboardingFormValues,
      logoUploaded,
      logoFileName: logoUploaded ? values.logoFileName : undefined,
    };
  }

  return {
    ...values,
    companyName: values.companyName || licenseFields.companyName,
    creditCode: values.creditCode || licenseFields.creditCode,
    registeredAddress: values.registeredAddress || values.address || licenseFields.address,
    registeredRegion: values.registeredRegion?.length ? values.registeredRegion : [...licenseFields.registeredRegion],
    address: values.address || licenseFields.address,
    licenseUploaded,
    licenseName: licenseUploaded ? values.licenseName : undefined,
    logoUploaded,
    logoFileName: logoUploaded ? values.logoFileName : undefined,
  };
}

function hasAnyCompanyOnboardingValue(values: CompanyOnboardingFormValues): boolean {
  return [
    values.companyName,
    values.shortName,
    values.creditCode,
    values.registeredAddress,
    values.legalPersonName,
    values.registeredRegion?.join(''),
    values.address,
    values.recruitmentContact,
    values.recruitmentContactPhone,
    values.landlinePhone,
    values.wechatId,
    values.contactEmail,
    values.companyType,
    values.industry,
  ].some(Boolean) || (values.accessibilityTags?.length ?? 0) > 0;
}

export function getVisibleReview(
  mode: CompanyOnboardingUiMode,
  review: CompanyOnboardingReview,
  auditFlags: CompanyOnboardingAuditFlags,
): CompanyOnboardingReview {
  if (mode === 'not_submitted' || mode === 'editing') {
    return { status: CompanyAuthStatus.Submitted };
  }

  const displayReview = getCompanyOnboardingReviewStatusForDisplay(review, auditFlags);

  if (mode === 'reviewing') {
    return displayReview;
  }

  return displayReview;
}

export function shouldShowCompanyOnboardingSteps(
  mode: CompanyOnboardingUiMode,
  shouldShowWizard: boolean,
  isSubmitSuccess: boolean,
): boolean {
  return mode !== 'approved' && (shouldShowWizard || isSubmitSuccess);
}

export function toAntdTagColor(tone: StatusTone): string {
  const colorMap: Record<StatusTone, string> = {
    default: 'default',
    info: 'processing',
    success: 'success',
    warning: 'warning',
    danger: 'error',
    muted: 'default',
  };

  return colorMap[tone];
}

export function toAntdAlertType(tone: StatusTone): 'info' | 'success' | 'warning' | 'error' {
  const typeMap: Record<StatusTone, 'info' | 'success' | 'warning' | 'error'> = {
    default: 'info',
    info: 'info',
    success: 'success',
    warning: 'warning',
    danger: 'error',
    muted: 'info',
  };

  return typeMap[tone];
}
