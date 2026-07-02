'use client';

import {
  buildApplicationLeadListPath,
  type PageResponseDto,
  requestJson,
} from './lead-pool-api-client';
import type {
  ApplicationLeadDto,
  LeadPoolApiAdapter,
} from './lead-pool-contract';
import {
  mapApplicationLeadForDisplay,
  toRow,
} from './lead-pool-mapper';
import { mockLeadPoolApi } from './lead-pool-mock';
import {
  LEAD_POOL_API_SOURCE,
  LeadPoolApiError,
  leadPoolActionEndpoints,
} from './lead-pool-policy';

export type {
  ApplicationLeadDto,
  DeliveryStatus,
  LeadPoolApiAdapter,
  LeadPoolAssignPayload,
  LeadPoolCompletePayload,
  LeadPoolCompletionReason,
  LeadPoolDetail,
  LeadPoolFollowupPayload,
  LeadPoolInterviewStatus,
  LeadPoolListQuery,
  LeadPoolRow,
  LeadPoolSource,
  LeadPoolStatus,
} from './lead-pool-contract';
export {
  leadPoolActionMatrix,
  leadPoolCompletionReasonLabelMap,
  leadPoolWorkflowStatuses,
  leadSourceLabelMap,
  leadStatusBadgeMetaMap,
  leadStatusLabelMap,
  deliveryStatusLabelMap,
  interviewStatusLabelMap,
} from './lead-pool-meta';
export type { LeadPoolActionKey } from './lead-pool-meta';
export {
  buildApplicationLeadListPath,
  requestJson,
} from './lead-pool-api-client';
export type { PageResponseDto } from './lead-pool-api-client';
export {
  isResumeMatchingSlaOverdue,
  mapApplicationLeadForDisplay,
  toRow,
} from './lead-pool-mapper';
export { mockLeadPoolApi } from './lead-pool-mock';
export {
  ADMIN_SESSION_ACCOUNT_HEADER,
  LEAD_POOL_ACTION_REAL_API_POLICY,
  LEAD_POOL_API_BASE_PATH,
  LEAD_POOL_API_SOURCE,
  LEAD_POOL_DEFAULT_API_SOURCE,
  LEAD_POOL_SEARCH_TRIGGER,
  LEAD_POOL_TABLE_SCROLL_X,
  LeadPoolApiError,
  followupActionUnavailableMessage,
  getSafeLeadPoolActionErrorMessage,
  getSafeLeadPoolReadErrorMessage,
  leadPoolActionEndpoints,
  leadPoolApiEndpoints,
  leadPoolApiQueryKeys,
  leadPoolForbiddenApiQueryKeys,
} from './lead-pool-policy';

type AssignApplicationLeadRequestBody = {
  assignedTo: string;
};

type FollowApplicationLeadRequestBody = {
  contactTarget: 'candidate' | 'enterprise';
  note: string;
  demandTags?: string[];
  nextFollowAt?: string;
};

type CompleteApplicationLeadRequestBody = {
  completionReason: string;
};

export function buildLeadPoolActionPath(action: keyof typeof leadPoolActionEndpoints, leadId: string) {
  const encodedLeadId = encodeURIComponent(leadId);

  if (action === 'followup') {
    return `/admin/application-leads/${encodedLeadId}/follow-records`;
  }

  if (action === 'complete') {
    return `/admin/application-leads/${encodedLeadId}/complete`;
  }

  return `/admin/application-leads/${encodedLeadId}/assign`;
}

function buildPostRequestInit(body: unknown): RequestInit {
  return {
    method: 'POST',
    body: JSON.stringify(body),
  };
}

const applicationLeadApi: LeadPoolApiAdapter = {
  async list(query = {}) {
    const data = await requestJson<PageResponseDto<ApplicationLeadDto> | ApplicationLeadDto[]>(
      buildApplicationLeadListPath('/admin/application-leads', query),
    );
    const items = Array.isArray(data) ? data : data.items;

    if (!Array.isArray(items)) {
      throw new LeadPoolApiError('接口响应格式错误', 502);
    }

    return items.map((item) => toRow(mapApplicationLeadForDisplay(item)));
  },

  async detail(leadId) {
    const data = await requestJson<ApplicationLeadDto>(`/admin/application-leads/${encodeURIComponent(leadId)}`);

    return mapApplicationLeadForDisplay(data);
  },

  async followup(payload) {
    const body: FollowApplicationLeadRequestBody = {
      contactTarget: payload.contactTarget ?? 'candidate',
      note: payload.note,
      nextFollowAt: payload.nextFollowAt,
    };
    const data = await requestJson<ApplicationLeadDto>(
      buildLeadPoolActionPath('followup', payload.leadId),
      buildPostRequestInit(body),
    );

    return mapApplicationLeadForDisplay(data);
  },

  async complete(payload) {
    const body: CompleteApplicationLeadRequestBody = {
      completionReason: payload.reason,
    };
    const data = await requestJson<ApplicationLeadDto>(
      buildLeadPoolActionPath('complete', payload.leadId),
      buildPostRequestInit(body),
    );

    return mapApplicationLeadForDisplay(data);
  },

  async assign(payload) {
    const body: AssignApplicationLeadRequestBody = {
      assignedTo: payload.assignedTo,
    };
    const data = await requestJson<ApplicationLeadDto>(
      buildLeadPoolActionPath('assign', payload.leadId),
      buildPostRequestInit(body),
    );

    return mapApplicationLeadForDisplay(data);
  },
};

export const leadPoolApi: LeadPoolApiAdapter =
  LEAD_POOL_API_SOURCE === 'api' ? applicationLeadApi : mockLeadPoolApi;
