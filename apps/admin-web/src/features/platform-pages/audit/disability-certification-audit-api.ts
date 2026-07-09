'use client';

import { DISABILITY_CERTIFICATION_AUDIT_SOURCE } from './disability-certification-audit-policy';
import { disabilityCertificationAuditClient, disabilityCertificationAuditApiEndpoints } from './disability-certification-audit-client';
import { devFallbackDisabilityCertificationAuditReadApi } from './disability-certification-audit-fixture';
import {
  mapDetailForDisplay,
  mapListItemForDisplay,
  mapLogDetailForDisplay,
  toApiStatus,
} from './disability-certification-audit-mapper';
import { mapStatusCountsForTabs } from './disability-certification-audit-policy';
import type {
  DisabilityCertificationAuditAdapter,
  DisabilityCertificationAuditListQuery,
  DisabilityCertificationAuditReadAdapter,
} from './disability-certification-audit-types';

export type {
  DisabilityCertificationAuditAdapter,
  DisabilityCertificationAuditDetail,
  DisabilityCertificationAuditListQuery,
  DisabilityCertificationAuditListResult,
  DisabilityCertificationAuditReviewAction,
  DisabilityCertificationAuditRow,
  DisabilityCertificationAuditStatus,
  DisabilityCertificationAuditTabKey,
} from './disability-certification-audit-types';
export {
  buildDisabilityCertificationAuditTabCounts,
  canReviewDisabilityCertificationAudit,
  DISABILITY_CERTIFICATION_AUDIT_SOURCE,
  DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X,
  disabilityCertificationAuditTabs,
  disabilityCertificationCategoryFilterOptions,
  disabilityCertificationLevelFilterOptions,
  disabilityCertificationStatusLabelMap,
  disabilityCertificationStatusMetaMap,
  getDisabilityCertificationReviewActionState,
  isPendingDisabilityCertificationAuditStatus,
  mapStatusCountsForTabs,
} from './disability-certification-audit-policy';
export {
  DisabilityCertificationAuditApiError,
  disabilityCertificationAuditApiEndpoints,
  requestJson,
} from './disability-certification-audit-client';
export {
  mapDetailForDisplay,
  mapListItemForDisplay,
  mapLogDetailForDisplay,
} from './disability-certification-audit-mapper';

export const DISABILITY_CERTIFICATION_AUDIT_DEV_FALLBACK = 'dev_mock_fixture_when_api_unavailable' as const;
export const DISABILITY_CERTIFICATION_AUDIT_DEV_FALLBACK_ENV = 'NEXT_PUBLIC_ADMIN_DISABILITY_AUDIT_DEV_FALLBACK' as const;
export const DISABILITY_CERTIFICATION_AUDIT_REAL_API_CONTRACT = {
  source: DISABILITY_CERTIFICATION_AUDIT_SOURCE,
  auditType: 'shared_kernel_disability_certificate',
  listEndpoint: disabilityCertificationAuditApiEndpoints.list,
  detailEndpoint: disabilityCertificationAuditApiEndpoints.detail,
  logsEndpoint: disabilityCertificationAuditApiEndpoints.logs,
  reviewEndpoint: disabilityCertificationAuditApiEndpoints.review,
  statusHistoryEndpoint: disabilityCertificationAuditApiEndpoints.statusHistory,
  fallback: DISABILITY_CERTIFICATION_AUDIT_DEV_FALLBACK,
  fallbackEnv: DISABILITY_CERTIFICATION_AUDIT_DEV_FALLBACK_ENV,
} as const;
export const DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT = DISABILITY_CERTIFICATION_AUDIT_REAL_API_CONTRACT;

function isDevFallbackEnabled() {
  return (
    process.env.NODE_ENV !== 'production' &&
    process.env.NEXT_PUBLIC_ADMIN_DISABILITY_AUDIT_DEV_FALLBACK === 'true'
  );
}

async function withExplicitDevFallback<T>(operation: () => Promise<T>, fallback: () => Promise<T>) {
  try {
    return await operation();
  } catch (error) {
    if (isDevFallbackEnabled()) {
      return fallback();
    }

    throw error;
  }
}

function buildListPath(query: DisabilityCertificationAuditListQuery = {}) {
  const params = new URLSearchParams();
  const status = toApiStatus(query.status);

  if (query.keyword?.trim()) {
    params.set('keyword', query.keyword.trim());
  }

  if (status) {
    params.set('status', status);
  }

  if (query.disabilityCategory) {
    params.set('disabilityType', query.disabilityCategory);
  }

  if (query.disabilityLevel) {
    params.set('disabilityLevel', query.disabilityLevel);
  }

  if (query.dateRange) {
    params.set('submittedFrom', query.dateRange[0]);
    params.set('submittedTo', query.dateRange[1]);
  }

  params.set('page', '1');
  params.set('pageSize', '50');

  const queryString = params.toString();

  return `/api/v1/admin/disability-certification-audit-tasks${queryString ? `?${queryString}` : ''}`;
}

const realDisabilityCertificationAuditReadApi: DisabilityCertificationAuditReadAdapter = {
  async list(query = {}) {
    const page = await disabilityCertificationAuditClient.list(buildListPath(query));
    const rows = page.items.map(mapListItemForDisplay);

    return {
      rows,
      tabCounts: mapStatusCountsForTabs(page.statusCounts),
    };
  },

  async detail(certificationId) {
    const detail = await disabilityCertificationAuditClient.detail(certificationId);

    return mapDetailForDisplay(detail);
  },

  async logDetail(certificationId, query = {}) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;
    const logs = await disabilityCertificationAuditClient.logs(certificationId, page, pageSize);
    const statusHistory = await disabilityCertificationAuditClient.statusHistory(certificationId);

    return mapLogDetailForDisplay(certificationId, logs, { page, pageSize }, statusHistory);
  },
};

export function getSafeDisabilityCertificationAuditErrorMessage(
  _error: unknown,
  fallback = '残疾证审核加载失败，请稍后重试',
) {
  return fallback;
}

export const disabilityCertificationAuditApi: DisabilityCertificationAuditAdapter = {
  async list(query = {}) {
    return withExplicitDevFallback(
      () => realDisabilityCertificationAuditReadApi.list(query),
      () => devFallbackDisabilityCertificationAuditReadApi.list(query),
    );
  },

  async detail(certificationId) {
    return withExplicitDevFallback(
      () => realDisabilityCertificationAuditReadApi.detail(certificationId),
      () => devFallbackDisabilityCertificationAuditReadApi.detail(certificationId),
    );
  },

  async approve(certificationId) {
    const result = await disabilityCertificationAuditClient.review(certificationId, 'approve');

    return mapDetailForDisplay(result.auditTask);
  },

  async reject(certificationId, rejectReason) {
    const result = await disabilityCertificationAuditClient.review(certificationId, 'reject', rejectReason);

    return mapDetailForDisplay(result.auditTask);
  },

  async logDetail(certificationId, query = {}) {
    return withExplicitDevFallback(
      () => realDisabilityCertificationAuditReadApi.logDetail(certificationId, query),
      () => devFallbackDisabilityCertificationAuditReadApi.logDetail(certificationId, query),
    );
  },
};
