'use client';

import type { EnterprisePublicTalentResumeDto } from '@nuanyi/shared-kernel';
import {
  buildApplicationLeadListPath,
  type PageResponseDto,
  requestJson,
} from './lead-pool-api-client';
import { applicationLeadActionsApi } from './lead-pool-action-api';
import type {
  ApplicationLeadDto,
  LeadPoolApiAdapter,
  LeadPoolListResult,
} from './lead-pool-contract';
import {
  mapApplicationLeadForDisplay,
  toRow,
} from './lead-pool-mapper';
import {
  LEAD_POOL_API_SOURCE,
  LeadPoolApiError,
} from './lead-pool-policy';

export type {
  ApplicationLeadDto,
  DeliveryStatus,
  LeadPoolApiAdapter,
  LeadPoolAssignPayload,
  LeadPoolCompletePayload,
  LeadPoolCompletionReason,
  LeadPoolDetail,
  LeadPoolUnifiedFollowupPayload,
  LeadPoolInterviewStatus,
  LeadPoolListQuery,
  LeadPoolRow,
  LeadPoolSource,
  LeadPoolSlaStatus,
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
  applicationLeadActionsApi,
  buildLeadPoolActionPath,
} from './lead-pool-action-api';
export {
  isResumeMatchingSlaOverdue,
  mapApplicationLeadForDisplay,
  toRow,
} from './lead-pool-mapper';
export { mockLeadPoolApi } from './lead-pool-mock';
export {
  LEAD_POOL_ACTION_REAL_API_POLICY,
  LEAD_POOL_API_BASE_PATH,
  LEAD_POOL_API_SOURCE,
  LEAD_POOL_DEFAULT_API_SOURCE,
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY,
  LEAD_POOL_RBAC_PERMISSION_DENIED_ERROR_CODE,
  LEAD_POOL_SEARCH_TRIGGER,
  LEAD_POOL_TABLE_SCROLL_X,
  LeadPoolApiError,
  getSafeLeadPoolActionErrorMessage,
  getSafeLeadPoolReadErrorMessage,
  leadPoolActionEndpoints,
  leadPoolApiEndpoints,
  leadPoolApiQueryKeys,
  leadPoolForbiddenApiQueryKeys,
} from './lead-pool-policy';

const applicationLeadApi: LeadPoolApiAdapter = {
  async list(query = {}) {
    const data = await requestJson<PageResponseDto<ApplicationLeadDto>>(
      buildApplicationLeadListPath('/admin/application-leads', query),
    );

    if (!Array.isArray(data.items)) {
      throw new LeadPoolApiError('接口响应格式错误', 502);
    }

    const totalItems = data.pagination.totalItems ?? data.pagination.total ?? data.items.length;
    const totalPages = data.pagination.totalPages ?? Math.ceil(totalItems / data.pagination.pageSize);

    return {
      rows: data.items.map((item) => toRow(mapApplicationLeadForDisplay(item))),
      pagination: {
        page: data.pagination.page,
        pageSize: data.pagination.pageSize,
        total: totalItems,
        totalItems,
        totalPages,
        hasMore: data.pagination.page < totalPages,
      },
      statusCounts: {
        all: data.statusCounts.total,
        pending_assignment: data.statusCounts.pending_assignment,
        pending_follow: data.statusCounts.pending_follow,
        following: data.statusCounts.following,
        completed: data.statusCounts.completed,
      },
    } satisfies LeadPoolListResult;
  },

  async detail(leadId) {
    const data = await requestJson<ApplicationLeadDto>(`/admin/application-leads/${encodeURIComponent(leadId)}`);

    return mapApplicationLeadForDisplay(data);
  },

  ...applicationLeadActionsApi,
};

export const leadPoolApi: LeadPoolApiAdapter = applicationLeadApi;

export const applicationLeadResumeApi = {
  get(leadId: string) {
    return requestJson<EnterprisePublicTalentResumeDto>(
      `/admin/application-leads/${encodeURIComponent(leadId)}/resume`,
    );
  },
};
