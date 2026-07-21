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
  OfficialLeadListQuery,
  OfficialLeadListResult,
} from './official-leads-contract';
import { officialLeadsApiClient } from './official-leads-api-client';
import {
  mapCompanyOnboardingLeadDetail,
  mapCompanyOnboardingLeadRow,
  mapDisabilityRegistrationLeadDetail,
  mapDisabilityRegistrationLeadRow,
} from './official-leads-mapper';

export const OFFICIAL_LEADS_API_PENDING_NOTE =
  '官网线索只使用真实 API；接口失败时展示错误，不回退本地 mock。' as const;

function mapListRow(kind: OfficialLeadKind, item: AdminMarketingContactLeadListItemDto) {
  return kind === 'company_onboarding' ? mapCompanyOnboardingLeadRow(item) : mapDisabilityRegistrationLeadRow(item);
}

function mapDetail(kind: OfficialLeadKind, detail: AdminMarketingContactLeadDetailDto) {
  return kind === 'company_onboarding' ? mapCompanyOnboardingLeadDetail(detail) : mapDisabilityRegistrationLeadDetail(detail);
}

async function readDetail<TDetail>(kind: OfficialLeadKind, leadId: string): Promise<TDetail> {
  return mapDetail(kind, await officialLeadsApiClient.detail(leadId)) as TDetail;
}

function createOfficialLeadsApi<TListRow, TDetail extends TListRow>(
  kind: OfficialLeadKind,
): OfficialLeadApi<TListRow, TDetail> {
  return {
    async list(query: OfficialLeadListQuery): Promise<OfficialLeadListResult<TListRow>> {
      const page = await officialLeadsApiClient.list(kind, query);
      return {
        rows: page.items.map((item) => mapListRow(kind, item) as TListRow),
        pagination: page.pagination,
        statusCounts: page.statusCounts,
      };
    },
    async detail(leadId) {
      return readDetail<TDetail>(kind, leadId);
    },
    async assign(payload) {
      await officialLeadsApiClient.assign(payload);
      return readDetail<TDetail>(kind, payload.leadId);
    },
    async followup(payload) {
      await officialLeadsApiClient.followup(payload);
      return readDetail<TDetail>(kind, payload.leadId);
    },
    async complete(payload) {
      await officialLeadsApiClient.complete(payload);
      return readDetail<TDetail>(kind, payload.leadId);
    },
  };
}

export const companyOnboardingOfficialLeadsApi: OfficialLeadApi<
  CompanyOnboardingOfficialLeadRow,
  CompanyOnboardingOfficialLeadDetail
> = createOfficialLeadsApi('company_onboarding');

export const disabilityRegistrationOfficialLeadsApi: OfficialLeadApi<
  DisabilityRegistrationOfficialLeadRow,
  DisabilityRegistrationOfficialLeadDetail
> = createOfficialLeadsApi('disability_registration');
