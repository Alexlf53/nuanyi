'use client';

import type {
  AdminMarketingContactLeadDetailDto,
  AdminMarketingContactLeadListItemDto,
  CompanyOnboardingOfficialLeadDetail,
  CompanyOnboardingOfficialLeadRow,
  DisabilityRegistrationOfficialLeadDetail,
  DisabilityRegistrationOfficialLeadRow,
  OfficialLeadApi,
  OfficialLeadKind,
} from './official-leads-contract';
import { OfficialLeadsApiError, officialLeadsApiClient } from './official-leads-api-client';
import {
  mapCompanyOnboardingLeadDetail,
  mapCompanyOnboardingLeadRow,
  mapDisabilityRegistrationLeadDetail,
  mapDisabilityRegistrationLeadRow,
} from './official-leads-mapper';
import { officialCompanyLeadMockApi, officialDisabilityLeadMockApi } from './official-leads-mock';

export const OFFICIAL_LEADS_API_PENDING_NOTE =
  '官网线索默认走真实 API；接口失败或本地数据库未初始化时回退到本地 mock。' as const;

async function withFallback<T>(operation: () => Promise<T>, fallback: () => Promise<T>) {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof OfficialLeadsApiError) {
      return fallback();
    }
    throw error;
  }
}

function mapListRow(kind: OfficialLeadKind, item: AdminMarketingContactLeadListItemDto) {
  return kind === 'company_onboarding' ? mapCompanyOnboardingLeadRow(item) : mapDisabilityRegistrationLeadRow(item);
}

function mapDetail(kind: OfficialLeadKind, detail: AdminMarketingContactLeadDetailDto) {
  return kind === 'company_onboarding' ? mapCompanyOnboardingLeadDetail(detail) : mapDisabilityRegistrationLeadDetail(detail);
}

function createOfficialLeadsApi<TListRow, TDetail extends TListRow>(
  kind: OfficialLeadKind,
  fallbackApi: OfficialLeadApi<TListRow, TDetail>,
): OfficialLeadApi<TListRow, TDetail> {
  return {
    async list(query = {}) {
      return withFallback(
        async () => {
          const page = await officialLeadsApiClient.list(kind, query);
          return page.items.map((item) => mapListRow(kind, item) as TListRow);
        },
        () => fallbackApi.list(query),
      );
    },
    async detail(leadId) {
      return withFallback(
        async () => mapDetail(kind, await officialLeadsApiClient.detail(leadId)) as TDetail,
        () => fallbackApi.detail(leadId),
      );
    },
    async assign(payload) {
      return withFallback(
        async () => mapDetail(kind, await officialLeadsApiClient.assign(payload)) as TDetail,
        () => fallbackApi.assign(payload),
      );
    },
    async followup(payload) {
      return withFallback(
        async () => mapDetail(kind, await officialLeadsApiClient.followup(payload)) as TDetail,
        () => fallbackApi.followup(payload),
      );
    },
    async complete(payload) {
      return withFallback(
        async () => mapDetail(kind, await officialLeadsApiClient.complete(payload)) as TDetail,
        () => fallbackApi.complete(payload),
      );
    },
  };
}

export const companyOnboardingOfficialLeadsApi: OfficialLeadApi<
  CompanyOnboardingOfficialLeadRow,
  CompanyOnboardingOfficialLeadDetail
> = createOfficialLeadsApi('company_onboarding', officialCompanyLeadMockApi);

export const disabilityRegistrationOfficialLeadsApi: OfficialLeadApi<
  DisabilityRegistrationOfficialLeadRow,
  DisabilityRegistrationOfficialLeadDetail
> = createOfficialLeadsApi('disability_registration', officialDisabilityLeadMockApi);
