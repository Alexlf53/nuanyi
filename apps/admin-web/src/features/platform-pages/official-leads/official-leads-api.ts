'use client';

import type {
  CompanyOnboardingOfficialLeadDetail,
  CompanyOnboardingOfficialLeadRow,
  DisabilityRegistrationOfficialLeadDetail,
  DisabilityRegistrationOfficialLeadRow,
  OfficialLeadApi,
} from './official-leads-contract';
import { officialCompanyLeadMockApi, officialDisabilityLeadMockApi } from './official-leads-mock';

export const OFFICIAL_LEADS_API_PENDING_NOTE =
  '官网线索 admin endpoint 待 API 合入，当前页面走本地 adapter mock 双态。' as const;

export const companyOnboardingOfficialLeadsApi: OfficialLeadApi<
  CompanyOnboardingOfficialLeadRow,
  CompanyOnboardingOfficialLeadDetail
> = officialCompanyLeadMockApi;

export const disabilityRegistrationOfficialLeadsApi: OfficialLeadApi<
  DisabilityRegistrationOfficialLeadRow,
  DisabilityRegistrationOfficialLeadDetail
> = officialDisabilityLeadMockApi;
