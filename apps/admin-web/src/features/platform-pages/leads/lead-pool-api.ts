'use client';

import {
  buildApplicationLeadListPath,
  type PageResponseDto,
  requestJson,
} from './lead-pool-api-client';
import { applicationLeadActionsApi } from './lead-pool-action-api';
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
  ADMIN_SESSION_ACCOUNT_HEADER,
  LEAD_POOL_ACTION_REAL_API_POLICY,
  LEAD_POOL_API_BASE_PATH,
  LEAD_POOL_API_SOURCE,
  LEAD_POOL_DEFAULT_API_SOURCE,
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY,
  LEAD_POOL_RBAC_PERMISSION_DENIED_ERROR_CODE,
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

  ...applicationLeadActionsApi,
};

export const leadPoolApi: LeadPoolApiAdapter =
  LEAD_POOL_API_SOURCE === 'api' ? applicationLeadApi : mockLeadPoolApi;
