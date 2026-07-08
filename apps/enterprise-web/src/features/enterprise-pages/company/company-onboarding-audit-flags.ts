import { CompanyAuthStatus } from '@nuanyi/shared-kernel';

import type { CompanyOnboardingReview } from './company-onboarding-model';

export interface CompanyOnboardingAuditFlags {
  enableThirdPartyVerification: boolean;
  enablePlatformAudit: boolean;
}

export const defaultCompanyOnboardingAuditFlags: CompanyOnboardingAuditFlags = {
  enableThirdPartyVerification: false,
  enablePlatformAudit: true,
};

export function resolveCompanyOnboardingAuditFlags(input?: Partial<CompanyOnboardingAuditFlags>): CompanyOnboardingAuditFlags {
  return {
    enableThirdPartyVerification: input?.enableThirdPartyVerification ?? readBooleanEnv('NEXT_PUBLIC_ENABLE_THIRD_PARTY_VERIFICATION') ?? defaultCompanyOnboardingAuditFlags.enableThirdPartyVerification,
    enablePlatformAudit: input?.enablePlatformAudit ?? readBooleanEnv('NEXT_PUBLIC_ENABLE_PLATFORM_AUDIT') ?? defaultCompanyOnboardingAuditFlags.enablePlatformAudit,
  };
}

export function getCompanyOnboardingReviewStatusForDisplay(
  review: CompanyOnboardingReview,
  flags: CompanyOnboardingAuditFlags,
): CompanyOnboardingReview {
  if (!flags.enableThirdPartyVerification && isThirdPartyCompanyAuthStatus(review.status)) {
    return {
      ...review,
      status: flags.enablePlatformAudit ? CompanyAuthStatus.PlatformPending : CompanyAuthStatus.Approved,
    };
  }

  if (!flags.enablePlatformAudit && review.status === CompanyAuthStatus.PlatformPending) {
    return {
      ...review,
      status: CompanyAuthStatus.Approved,
    };
  }

  if (review.status === CompanyAuthStatus.RiskReview) {
    // Enterprise onboarding should keep risk review out of the primary user-facing flow.
    return {
      ...review,
      status: flags.enablePlatformAudit ? CompanyAuthStatus.PlatformPending : CompanyAuthStatus.Approved,
    };
  }

  return review;
}

export function getCompanyOnboardingStepItems(flags: CompanyOnboardingAuditFlags) {
  const reviewStepTitle = flags.enablePlatformAudit ? '等待平台审核' : '认证完成';
  const reviewStepContent = flags.enablePlatformAudit ? '查看平台审核结果' : '提交后查看认证结果';

  return [
    { title: '上传营业执照', content: 'OCR 识别基础信息' },
    { title: '填写资料', content: '补充联系信息与 Logo' },
    ...(flags.enableThirdPartyVerification
      ? [{ title: '第三方认证', content: '等待第三方认证结果' }]
      : []),
    { title: reviewStepTitle, content: reviewStepContent },
  ];
}

export function getCompanyOnboardingSubmitSuccessSubtitle(flags: CompanyOnboardingAuditFlags): string {
  if (!flags.enableThirdPartyVerification && !flags.enablePlatformAudit) {
    return '企业入驻资料已提交，当前流程无需第三方认证或平台审核，请刷新查看认证结果。';
  }

  if (!flags.enableThirdPartyVerification) {
    return '企业入驻资料已提交，当前流程不需要第三方认证，请等待平台审核结果。';
  }

  return '企业入驻资料已提交，请等待认证和审核结果。';
}

export function getCompanyOnboardingReviewingHint() {
  return '企业认证资料已提交，请等待平台审核结果。';
}

export function getCompanyOnboardingApprovedHint() {
  return '当前仅表示企业认证已通过，可继续企业端资料维护和职位操作。';
}

export function getCompanyOnboardingSubmitErrorMessage(error?: unknown) {
  return error instanceof Error ? error.message : '提交审核暂不可用，请稍后重试';
}

function isThirdPartyCompanyAuthStatus(status: CompanyAuthStatus): boolean {
  return status === CompanyAuthStatus.ThirdPartyPending
    || status === CompanyAuthStatus.ThirdPartyPassed
    || status === CompanyAuthStatus.ThirdPartyFailed;
}

function readBooleanEnv(key: 'NEXT_PUBLIC_ENABLE_THIRD_PARTY_VERIFICATION' | 'NEXT_PUBLIC_ENABLE_PLATFORM_AUDIT'): boolean | undefined {
  const value = process.env[key];
  if (value === undefined) {
    return undefined;
  }

  return value === 'true';
}
