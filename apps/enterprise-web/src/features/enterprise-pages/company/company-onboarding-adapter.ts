import { CompanyAuthStatus } from '@nuanyi/shared-kernel';

import { defaultCompanyOnboardingAuditFlags } from './company-onboarding-audit-flags';
import { emptyCompanyOnboardingFormValues } from './company-onboarding-constants';
import type { CompanyOnboardingState } from './company-onboarding-model';

// 企业尚未提交资料时只能展示空表单；审核状态必须来自 API 返回。
export const initialCompanyOnboardingState: CompanyOnboardingState = {
  formValues: emptyCompanyOnboardingFormValues,
  review: {
    status: CompanyAuthStatus.Submitted,
  },
  auditFlags: defaultCompanyOnboardingAuditFlags,
};
