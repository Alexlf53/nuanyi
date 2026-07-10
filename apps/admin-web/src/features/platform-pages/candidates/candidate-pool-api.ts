'use client';

import { requestAdminJson } from '../shared/admin-api-client';

type EntityStatusTone = 'default' | 'processing' | 'success' | 'warning' | 'error';

export type EntityKind = 'candidate' | 'company' | 'job';

export type EntityListQuery = {
  keyword?: string;
};

export type EntityStatusViewModel = {
  label: string;
  tone: EntityStatusTone;
};

export type CandidateEntityRow = {
  entityId: string;
  name: string;
  maskedMobile: string;
  city: string;
  disabilityCertificationStatus: EntityStatusViewModel;
  resumeSummary: string;
  applicationSummary: string;
  latestUpdatedAt: string;
};

export type CompanyEntityRow = {
  entityId: string;
  companyName: string;
  contactName: string;
  contactMobile: string;
  onboardingStatus: EntityStatusViewModel;
  auditSummary: string;
  jobSummary: string;
  latestUpdatedAt: string;
};

export type JobEntityRow = {
  entityId: string;
  jobTitle: string;
  companyName: string;
  city: string;
  auditStatus: EntityStatusViewModel;
  listingStatus: EntityStatusViewModel;
  latestUpdatedAt: string;
};

export type EntityRowMap = {
  candidate: CandidateEntityRow;
  company: CompanyEntityRow;
  job: JobEntityRow;
};

export type CandidateEntityDetail = CandidateEntityRow & {
  basicInfo: Array<{ label: string; value: string }>;
  disabilitySummary: Array<{ label: string; value: string }>;
  resumeSummaryItems: Array<{ label: string; value: string }>;
  applicationSummaryItems: Array<{ label: string; value: string }>;
};

export type CompanyEntityDetail = CompanyEntityRow & {
  basicInfo: Array<{ label: string; value: string }>;
  onboardingSummaryItems: Array<{ label: string; value: string }>;
  auditSummaryItems: Array<{ label: string; value: string }>;
  jobSummaryItems: Array<{ label: string; value: string }>;
};

export type JobEntityDetail = JobEntityRow & {
  basicInfo: Array<{ label: string; value: string }>;
  companySummaryItems: Array<{ label: string; value: string }>;
  auditSummaryItems: Array<{ label: string; value: string }>;
};

export type EntityDetailMap = {
  candidate: CandidateEntityDetail;
  company: CompanyEntityDetail;
  job: JobEntityDetail;
};

export type EntityListResult<TKind extends EntityKind> = {
  rows: EntityRowMap[TKind][];
};

type PageResponseDto<TItem> = {
  items: TItem[];
};

const ENTITY_MANAGEMENT_API_BASE_PATH = '/api/v1';
const entityManagementEndpoints = {
  candidate: {
    list: '/admin/entity-management/candidates',
    detail: (entityId: string) => `/admin/entity-management/candidates/${encodeURIComponent(entityId)}`,
  },
  company: {
    list: '/admin/entity-management/companies',
    detail: (entityId: string) => `/admin/entity-management/companies/${encodeURIComponent(entityId)}`,
  },
  job: {
    list: '/admin/entity-management/jobs',
    detail: (entityId: string) => `/admin/entity-management/jobs/${encodeURIComponent(entityId)}`,
  },
} as const;

export class EntityManagementApiError extends Error {
  constructor(message: string, readonly status: number) {
    super(message);
    this.name = 'EntityManagementApiError';
  }
}

export function getSafeEntityManagementErrorMessage(error: unknown, defaultMessage = '对象数据加载失败，请稍后重试') {
  if (error instanceof EntityManagementApiError && error.status === 401) {
    return '请重新登录';
  }

  return defaultMessage;
}

function buildListPath(kind: EntityKind, query: EntityListQuery) {
  const params = new URLSearchParams();
  const keyword = query.keyword?.trim();

  if (keyword) {
    params.set('keyword', keyword);
  }

  const queryString = params.toString();
  const path = entityManagementEndpoints[kind].list;

  return queryString ? `${path}?${queryString}` : path;
}

function requestJson<T>(path: string) {
  return requestAdminJson<T>(path, {
    basePath: ENTITY_MANAGEMENT_API_BASE_PATH,
    includeAdminSessionHeader: true,
    invalidEnvelopeMessage: '对象数据格式异常',
    createError: (message, status) => new EntityManagementApiError(message, status),
  });
}

export async function listEntityRows<TKind extends EntityKind>(
  kind: TKind,
  query: EntityListQuery = {},
): Promise<EntityListResult<TKind>> {
  const data = await requestJson<PageResponseDto<EntityRowMap[TKind]>>(buildListPath(kind, query));

  return {
    rows: data.items,
  };
}

export async function getEntityDetail<TKind extends EntityKind>(
  kind: TKind,
  entityId: string,
): Promise<EntityDetailMap[TKind]> {
  return requestJson<EntityDetailMap[TKind]>(entityManagementEndpoints[kind].detail(entityId));
}
