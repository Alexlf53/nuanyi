'use client';

import { requestAdminJson } from '../shared/admin-api-client';
import type {
  AdminMarketingContactLeadDetailDto,
  AdminMarketingContactLeadListItemDto,
  OfficialLeadAssignPayload,
  OfficialLeadCompletePayload,
  OfficialLeadFollowupPayload,
  OfficialLeadKind,
  OfficialLeadListQuery,
} from './official-leads-contract';

type PageResponseDto<TItem> = {
  items: TItem[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  statusCounts: Record<'pending_assignment' | 'pending_follow' | 'following' | 'completed', number>;
};

export class OfficialLeadsApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'OfficialLeadsApiError';
  }
}

function toIdentity(kind: OfficialLeadKind) {
  return kind === 'company_onboarding' ? 'enterprise' : 'jobseeker';
}

function buildListPath(kind: OfficialLeadKind, query: OfficialLeadListQuery) {
  const params = new URLSearchParams();
  params.set('identity', toIdentity(kind));
  if (query.leadStatus && query.leadStatus !== 'all') {
    params.set('status', query.leadStatus);
  }
  if (query.keyword?.trim()) {
    params.set('keyword', query.keyword.trim());
  }
  if (query.dateRange) {
    params.set('dateFrom', query.dateRange[0]);
    params.set('dateTo', query.dateRange[1]);
  }
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));
  return `/api/v1/admin/marketing/contact-leads?${params.toString()}`;
}

function requestJson<T>(path: string, init?: RequestInit) {
  return requestAdminJson<T>(path, {
    init,
    requireAdminBearer: true,
    invalidEnvelopeMessage: '官网线索接口响应格式错误',
    createError: (message, status) => new OfficialLeadsApiError(message, status),
  });
}

export const officialLeadsApiClient = {
  list(kind: OfficialLeadKind, query: OfficialLeadListQuery) {
    return requestJson<PageResponseDto<AdminMarketingContactLeadListItemDto>>(buildListPath(kind, query));
  },
  detail(leadId: string) {
    return requestJson<AdminMarketingContactLeadDetailDto>(
      `/api/v1/admin/marketing/contact-leads/${encodeURIComponent(leadId)}`,
    );
  },
  assign(payload: OfficialLeadAssignPayload) {
    return requestJson<AdminMarketingContactLeadDetailDto>(
      `/api/v1/admin/marketing/contact-leads/${encodeURIComponent(payload.leadId)}/assign`,
      { method: 'POST', body: JSON.stringify({ assignedTo: payload.assignedTo }) },
    );
  },
  followup(payload: OfficialLeadFollowupPayload) {
    return requestJson<AdminMarketingContactLeadDetailDto>(
      `/api/v1/admin/marketing/contact-leads/${encodeURIComponent(payload.leadId)}/follow-records`,
      {
        method: 'POST',
        body: JSON.stringify({
          contactTarget: payload.contactTarget,
          note: payload.note,
          nextFollowAt: payload.nextFollowAt,
        }),
      },
    );
  },
  complete(payload: OfficialLeadCompletePayload) {
    return requestJson<AdminMarketingContactLeadDetailDto>(
      `/api/v1/admin/marketing/contact-leads/${encodeURIComponent(payload.leadId)}/complete`,
      { method: 'POST', body: JSON.stringify({ completionReason: payload.reason }) },
    );
  },
};
