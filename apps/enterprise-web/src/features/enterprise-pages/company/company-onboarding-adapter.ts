import { CompanyAuthStatus } from '@nuanyi/shared-kernel';

import { defaultCompanyOnboardingAuditFlags } from './company-onboarding-audit-flags';
import { emptyCompanyOnboardingFormValues } from './company-onboarding-constants';
import type { CompanyOnboardingState } from './company-onboarding-model';

// A missing onboarding profile renders an empty form; review status must come from the adapter.
export const initialCompanyOnboardingState: CompanyOnboardingState = {
  formValues: emptyCompanyOnboardingFormValues,
  review: {
    status: CompanyAuthStatus.Submitted,
  },
  auditFlags: defaultCompanyOnboardingAuditFlags,
  hasOnboardingSubmission: false,
};
