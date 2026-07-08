import { CompanyAuthStatus, type EnterpriseSession } from '@nuanyi/shared-kernel';

import {
  createCompanyOnboardingSessionContext,
  getCurrentCompanyOnboarding,
} from '../company/company-onboarding-api-adapter';
import { getCompanyOnboardingReviewStatusForDisplay } from '../company/company-onboarding-audit-flags';
import type { CompanyOnboardingState } from '../company/company-onboarding-model';

export const enterpriseJobCertificationRequiredMessage = '请先完成企业认证，认证通过后可继续发布和管理职位。';

export interface EnterpriseJobCertificationGate {
  canManageJobs: boolean;
  status?: CompanyAuthStatus;
}

export function canManageEnterpriseJobsFromOnboardingState(
  onboardingState: CompanyOnboardingState | null,
): EnterpriseJobCertificationGate {
  if (!onboardingState) {
    return {
      canManageJobs: false,
    };
  }

  const displayReview = getCompanyOnboardingReviewStatusForDisplay(
    onboardingState.review,
    onboardingState.auditFlags,
  );

  return {
    canManageJobs: displayReview.status === CompanyAuthStatus.Approved,
    status: displayReview.status,
  };
}

export async function resolveEnterpriseJobCertificationGate(
  session: EnterpriseSession,
): Promise<EnterpriseJobCertificationGate> {
  try {
    return canManageEnterpriseJobsFromOnboardingState(
      await getCurrentCompanyOnboarding(createCompanyOnboardingSessionContext(session)),
    );
  } catch {
    return {
      canManageJobs: false,
    };
  }
}
