import { CompanyAuthStatus } from '@nuanyi/shared-kernel';

import {
  defaultCompanyOnboardingAuditFlags,
  getCompanyOnboardingApprovedHint,
  getCompanyOnboardingReviewStatusForDisplay,
  getCompanyOnboardingReviewingHint,
  getCompanyOnboardingSubmitErrorMessage,
  getCompanyOnboardingStepItems,
  getCompanyOnboardingSubmitSuccessSubtitle,
  resolveCompanyOnboardingAuditFlags,
} from './company/company-onboarding-audit-flags';
import { shouldShowCompanyOnboardingSteps } from './company/company-onboarding-helpers';

if (defaultCompanyOnboardingAuditFlags.enableThirdPartyVerification) {
  throw new Error('Company onboarding P0 must not require third-party verification by default.');
}

if (!defaultCompanyOnboardingAuditFlags.enablePlatformAudit) {
  throw new Error('Company onboarding P0 must keep platform audit enabled by default.');
}

const p0StepTitles = getCompanyOnboardingStepItems(defaultCompanyOnboardingAuditFlags).map((item) => item.title);
if (p0StepTitles.includes('第三方认证')) {
  throw new Error('Company onboarding P0 steps must not show third-party verification as required.');
}

if (p0StepTitles.some((title) => title.includes('风控'))) {
  throw new Error('Company onboarding P0 steps must not show risk review as required.');
}

const platformAuditOffFlags = resolveCompanyOnboardingAuditFlags({
  enableThirdPartyVerification: false,
  enablePlatformAudit: false,
});

const platformPendingDisplay = getCompanyOnboardingReviewStatusForDisplay(
  { status: CompanyAuthStatus.PlatformPending },
  platformAuditOffFlags,
);
if (platformPendingDisplay.status !== CompanyAuthStatus.Approved) {
  throw new Error('Company onboarding must display approved when platform audit is disabled.');
}

const thirdPartyPendingDisplay = getCompanyOnboardingReviewStatusForDisplay(
  { status: CompanyAuthStatus.ThirdPartyPending },
  defaultCompanyOnboardingAuditFlags,
);
if (thirdPartyPendingDisplay.status !== CompanyAuthStatus.PlatformPending) {
  throw new Error('Company onboarding must not expose third-party pending when third-party verification is disabled.');
}

const riskReviewDisplay = getCompanyOnboardingReviewStatusForDisplay(
  { status: CompanyAuthStatus.RiskReview },
  defaultCompanyOnboardingAuditFlags,
);
if (riskReviewDisplay.status !== CompanyAuthStatus.PlatformPending) {
  throw new Error('Company onboarding P0 must not expose risk review as a required branch.');
}

if (!getCompanyOnboardingSubmitSuccessSubtitle(defaultCompanyOnboardingAuditFlags).includes('不需要第三方认证')) {
  throw new Error('Company onboarding submit success copy must explain third-party verification is not required in P0.');
}

if (getCompanyOnboardingReviewingHint() !== '公司认证资料已提交，请等待平台审核结果。') {
  throw new Error('Company onboarding reviewing hint must stay aligned.');
}

if (getCompanyOnboardingApprovedHint() !== '当前仅表示公司认证已通过，可继续公司资料维护和职位操作。') {
  throw new Error('Company onboarding approved hint must stay aligned.');
}

if (getCompanyOnboardingSubmitErrorMessage() !== '提交审核暂不可用，请稍后重试') {
  throw new Error('Company onboarding submit error fallback must stay aligned.');
}

if (shouldShowCompanyOnboardingSteps('approved', true, false)) {
  throw new Error('Approved company profile must not show onboarding steps.');
}

if (!shouldShowCompanyOnboardingSteps('reviewing', true, false)) {
  throw new Error('Reviewing company profile must show onboarding steps.');
}
