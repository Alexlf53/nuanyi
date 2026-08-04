'use client';

import { requestAdminJson } from '../shared/admin-api-client';
import { formatAdminDateTime } from '../shared/admin-date-time';

type EntityStatusTone = 'default' | 'processing' | 'success' | 'warning' | 'error';

export type EntityKind = 'candidate' | 'company' | 'job';

export type EntityListQuery = {
  keyword?: string;
  page: number;
  pageSize: number;
};

export type EntityStatusViewModel = {
  label: string;
  tone: EntityStatusTone;
};

export type CandidateEntityRow = {
  entityId: string;
  name: string;
  mobileMasked: string;
  disabilityType: string;
  disabilityLevel: string;
  certificationStatus: EntityStatusViewModel;
  applicationSummary: string;
  latestUpdatedAt: string;
};

export type CompanyEntityRow = {
  entityId: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  authStatus: EntityStatusViewModel;
  auditSummary: string;
  jobSummary: string;
  applicationSummary: string;
  latestUpdatedAt: string;
};

export type JobEntityRow = {
  entityId: string;
  jobTitle: string;
  companyName: string;
  city: string;
  jobStatus: EntityStatusViewModel;
  auditSummary: string;
  applicationSummary: string;
  latestUpdatedAt: string;
};

export type EntityRowMap = {
  candidate: CandidateEntityRow;
  company: CompanyEntityRow;
  job: JobEntityRow;
};

export type CandidateEntityDetail = CandidateEntityRow & {
  contactSummaryItems: Array<{ label: string; value: string }>;
  certificationSummaryItems: Array<{ label: string; value: string }>;
  applicationSummaryItems: Array<{ label: string; value: string }>;
};

export type CompanyEntityDetail = CompanyEntityRow & {
  contactSummaryItems: Array<{ label: string; value: string }>;
  auditSummaryItems: Array<{ label: string; value: string }>;
  jobSummaryItems: Array<{ label: string; value: string }>;
};

export type JobEntityDetail = JobEntityRow & {
  companySummaryItems: Array<{ label: string; value: string }>;
  auditSummaryItems: Array<{ label: string; value: string }>;
  applicationSummaryItems: Array<{ label: string; value: string }>;
};

export type EntityDetailMap = {
  candidate: CandidateEntityDetail;
  company: CompanyEntityDetail;
  job: JobEntityDetail;
};

export type EntityListResult<TKind extends EntityKind> = {
  rows: EntityRowMap[TKind][];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

type PageResponseDto<TItem> = {
  items: TItem[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

type AdminDisabledPersonEntityListItemDto = {
  userId: string;
  name?: string;
  mobileMasked?: string;
  disabilityType?: string;
  disabilityLevel?: string;
  certificationStatus: string;
  latestAuditTaskId?: string;
  applicationCount: number;
  latestUpdatedAt: string;
};

type AdminDisabledPersonEntityDetailDto = AdminDisabledPersonEntityListItemDto & {
  contact: {
    mobile?: string;
    wechat?: string;
  };
  latestCertification: {
    auditTaskId: string;
    applicationId: string;
    status: string;
    submittedAt: string;
    reviewedAt?: string | null;
    reviewerId?: string | null;
    rejectReason?: string | null;
  };
  applications: Array<{
    applicationId: string;
    leadId: string;
    companyId: string;
    companyName: string;
    jobId: string;
    jobTitle: string;
    applicationStatus: string;
    leadStatus: string;
    latestUpdatedAt: string;
  }>;
};

type AdminCompanyEntityListItemDto = {
  companyId: string;
  companyName: string;
  companyShortName: string;
  unifiedSocialCreditCode: string;
  authStatus: string;
  latestAuditTaskId?: string;
  jobCount: number;
  applicationCount: number;
  latestUpdatedAt: string;
};

type AdminCompanyEntityDetailDto = AdminCompanyEntityListItemDto & {
  latestAudit: {
    auditTaskId: string;
    status: string;
    submittedAt: string;
    reviewedAt?: string | null;
    reviewerId?: string | null;
    rejectReason?: string | null;
  };
  contact: {
    recruitmentContactName: string;
    recruitmentContactMobile: string;
    adminMobile: string;
  };
  jobs: Array<{
    jobId: string;
    auditTaskId?: string;
    title: string;
    status: string;
    latestUpdatedAt: string;
  }>;
};

type AdminJobEntityListItemDto = {
  jobId: string;
  auditTaskId?: string;
  title: string;
  companyId: string;
  companyName: string;
  status: string;
  city?: string;
  applicationCount: number;
  latestUpdatedAt: string;
};

type AdminJobEntityDetailDto = AdminJobEntityListItemDto & {
  latestAudit: {
    auditTaskId?: string;
    status: string;
    submittedAt?: string;
    reviewedAt?: string | null;
    rejectReason?: string | null;
  };
  company: {
    companyId: string;
    companyName: string;
  };
  applications: Array<{
    applicationId: string;
    leadId: string;
    candidateName?: string;
    applicationStatus: string;
    leadStatus: string;
    latestUpdatedAt: string;
  }>;
};

type EntityListDtoMap = {
  candidate: AdminDisabledPersonEntityListItemDto;
  company: AdminCompanyEntityListItemDto;
  job: AdminJobEntityListItemDto;
};

type EntityDetailDtoMap = {
  candidate: AdminDisabledPersonEntityDetailDto;
  company: AdminCompanyEntityDetailDto;
  job: AdminJobEntityDetailDto;
};

const ENTITY_API_BASE_PATH = '/api/v1';
const entityEndpoints = {
  candidate: {
    list: '/admin/entities/disabled-persons',
    detail: (entityId: string) => `/admin/entities/disabled-persons/${encodeURIComponent(entityId)}`,
  },
  company: {
    list: '/admin/entities/companies',
    detail: (entityId: string) => `/admin/entities/companies/${encodeURIComponent(entityId)}`,
  },
  job: {
    list: '/admin/entities/jobs',
    detail: (entityId: string) => `/admin/entities/jobs/${encodeURIComponent(entityId)}`,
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
  params.set('page', String(query.page));
  params.set('pageSize', String(query.pageSize));

  const queryString = params.toString();
  const path = entityEndpoints[kind].list;

  return queryString ? `${path}?${queryString}` : path;
}

function requestJson<T>(path: string) {
  return requestAdminJson<T>(path, {
    basePath: ENTITY_API_BASE_PATH,
    requireAdminBearer: true,
    invalidEnvelopeMessage: '对象数据格式异常',
    createError: (message, status) => new EntityManagementApiError(message, status),
  });
}

function statusTone(status: string): EntityStatusTone {
  if (status.includes('approved') || status.includes('passed') || status === 'active' || status === 'published') {
    return 'success';
  }
  if (status.includes('pending') || status.includes('review')) {
    return 'warning';
  }
  if (status.includes('reject') || status.includes('failed') || status.includes('disabled')) {
    return 'error';
  }
  return 'processing';
}

function toStatusViewModel(status: string): EntityStatusViewModel {
  return {
    label: status,
    tone: statusTone(status),
  };
}

function displayValue(value: unknown) {
  if (value === null || value === undefined || value === '') {
    return '-';
  }

  return String(value);
}

function summarizeRecord(record: Record<string, unknown> | undefined, fields: Array<[string, string]>) {
  if (!record) {
    return fields.map(([label]) => ({ label, value: '-' }));
  }

  return fields.map(([label, key]) => ({ label, value: displayValue(record[key]) }));
}

function summarizeAudit(
  audit: { status: string; submittedAt?: string; reviewedAt?: string | null; rejectReason?: string | null },
  statusLabel: string,
  reviewedAtLabel: string,
) {
  return [
    { label: statusLabel, value: audit.status },
    { label: '提交时间', value: formatAdminDateTime(audit.submittedAt) },
    { label: reviewedAtLabel, value: formatAdminDateTime(audit.reviewedAt) },
    ...(audit.rejectReason ? [{ label: '驳回原因', value: audit.rejectReason }] : []),
  ];
}

function mapCandidateRow(dto: AdminDisabledPersonEntityListItemDto): CandidateEntityRow {
  return {
    entityId: dto.userId,
    name: displayValue(dto.name),
    mobileMasked: displayValue(dto.mobileMasked),
    disabilityType: displayValue(dto.disabilityType),
    disabilityLevel: displayValue(dto.disabilityLevel),
    certificationStatus: toStatusViewModel(dto.certificationStatus),
    applicationSummary: `${dto.applicationCount} 条投递`,
    latestUpdatedAt: formatAdminDateTime(dto.latestUpdatedAt),
  };
}

function mapCandidateDetail(dto: AdminDisabledPersonEntityDetailDto): CandidateEntityDetail {
  return {
    ...mapCandidateRow(dto),
    contactSummaryItems: summarizeRecord(dto.contact, [
      ['手机号', 'mobile'],
      ['微信号', 'wechat'],
    ]),
    certificationSummaryItems: [
      { label: '最近审核任务', value: displayValue(dto.latestAuditTaskId) },
      { label: '残障类别', value: displayValue(dto.disabilityType) },
      { label: '残障等级', value: displayValue(dto.disabilityLevel) },
      ...summarizeAudit(dto.latestCertification, '审核状态', '审核时间'),
    ],
    applicationSummaryItems: [
      { label: '投递数量', value: `${dto.applicationCount} 条` },
      { label: '最近投递', value: dto.applications.length ? displayValue(dto.applications[0]?.jobTitle ?? dto.applications[0]?.applicationId) : '-' },
    ],
  };
}

function mapCompanyRow(dto: AdminCompanyEntityListItemDto): CompanyEntityRow {
  return {
    entityId: dto.companyId,
    companyName: dto.companyName,
    companyShortName: dto.companyShortName,
    unifiedSocialCreditCode: dto.unifiedSocialCreditCode,
    authStatus: toStatusViewModel(dto.authStatus),
    auditSummary: dto.latestAuditTaskId ? `最近审核 ${dto.latestAuditTaskId}` : '暂无审核任务',
    jobSummary: `${dto.jobCount} 个职位`,
    applicationSummary: `${dto.applicationCount} 条投递`,
    latestUpdatedAt: formatAdminDateTime(dto.latestUpdatedAt),
  };
}

function mapCompanyDetail(dto: AdminCompanyEntityDetailDto): CompanyEntityDetail {
  return {
    ...mapCompanyRow(dto),
    contactSummaryItems: summarizeRecord(dto.contact, [
      ['招聘联系人', 'recruitmentContactName'],
      ['招聘联系电话', 'recruitmentContactMobile'],
      ['管理员手机号', 'adminMobile'],
    ]),
    auditSummaryItems: [
      { label: '认证状态', value: dto.authStatus },
      { label: '最近审核任务', value: displayValue(dto.latestAuditTaskId) },
      ...summarizeAudit(dto.latestAudit, '审核结果', '审核完成时间'),
    ],
    jobSummaryItems: [
      { label: '职位数量', value: `${dto.jobCount} 个` },
      { label: '投递数量', value: `${dto.applicationCount} 条` },
      { label: '最近职位', value: dto.jobs.length ? displayValue(dto.jobs[0]?.title ?? dto.jobs[0]?.jobId) : '-' },
    ],
  };
}

function mapJobRow(dto: AdminJobEntityListItemDto): JobEntityRow {
  return {
    entityId: dto.jobId,
    jobTitle: dto.title,
    companyName: dto.companyName,
    city: displayValue(dto.city),
    jobStatus: toStatusViewModel(dto.status),
    auditSummary: dto.auditTaskId ? `审核任务 ${dto.auditTaskId}` : '暂无审核任务',
    applicationSummary: `${dto.applicationCount} 条投递`,
    latestUpdatedAt: formatAdminDateTime(dto.latestUpdatedAt),
  };
}

function mapJobDetail(dto: AdminJobEntityDetailDto): JobEntityDetail {
  return {
    ...mapJobRow(dto),
    companySummaryItems: [
      { label: '公司名称', value: dto.companyName },
      { label: '公司编号', value: dto.companyId },
      ...summarizeRecord(dto.company, [
        ['认证状态', 'authStatus'],
        ['统一社会信用代码', 'unifiedSocialCreditCode'],
      ]),
    ],
    auditSummaryItems: [
      { label: '职位状态', value: dto.status },
      { label: '审核任务', value: displayValue(dto.auditTaskId) },
      ...summarizeAudit(dto.latestAudit, '审核状态', '审核完成时间'),
    ],
    applicationSummaryItems: [
      { label: '投递数量', value: `${dto.applicationCount} 条` },
      { label: '最近投递', value: dto.applications.length ? displayValue(dto.applications[0]?.candidateName ?? dto.applications[0]?.applicationId) : '-' },
    ],
  };
}

function mapRows<TKind extends EntityKind>(kind: TKind, items: EntityListDtoMap[TKind][]): EntityRowMap[TKind][] {
  if (kind === 'candidate') {
    return (items as AdminDisabledPersonEntityListItemDto[]).map(mapCandidateRow) as EntityRowMap[TKind][];
  }
  if (kind === 'company') {
    return (items as AdminCompanyEntityListItemDto[]).map(mapCompanyRow) as EntityRowMap[TKind][];
  }
  return (items as AdminJobEntityListItemDto[]).map(mapJobRow) as EntityRowMap[TKind][];
}

function mapDetail<TKind extends EntityKind>(kind: TKind, dto: EntityDetailDtoMap[TKind]): EntityDetailMap[TKind] {
  if (kind === 'candidate') {
    return mapCandidateDetail(dto as AdminDisabledPersonEntityDetailDto) as EntityDetailMap[TKind];
  }
  if (kind === 'company') {
    return mapCompanyDetail(dto as AdminCompanyEntityDetailDto) as EntityDetailMap[TKind];
  }
  return mapJobDetail(dto as AdminJobEntityDetailDto) as EntityDetailMap[TKind];
}

export async function listEntityRows<TKind extends EntityKind>(
  kind: TKind,
  query: EntityListQuery,
): Promise<EntityListResult<TKind>> {
  const data = await requestJson<PageResponseDto<EntityListDtoMap[TKind]>>(buildListPath(kind, query));

  return {
    rows: mapRows(kind, data.items),
    pagination: data.pagination,
  };
}

export async function getEntityDetail<TKind extends EntityKind>(
  kind: TKind,
  entityId: string,
): Promise<EntityDetailMap[TKind]> {
  const data = await requestJson<EntityDetailDtoMap[TKind]>(entityEndpoints[kind].detail(entityId));

  return mapDetail(kind, data);
}
