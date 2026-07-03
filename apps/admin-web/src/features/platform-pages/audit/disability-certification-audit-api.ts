'use client';

import { AuditStatus, AuditType } from '@nuanyi/shared-kernel';
import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';
import type { AdminTabCountMap } from '../shared/admin-tabs';
import type { ReviewLogDrawerDetail } from '../shared/review-log-drawer';

// Mirrors packages/shared-kernel/src/contracts disability-certification DTOs until the package export surface is refreshed.
type SharedDisabilityCertificationAuditStatus = AuditStatus.PlatformPending | AuditStatus.Approved | AuditStatus.Rejected;
type DisabilityCertificationApplicantDto = {
  userId: string;
  name: string;
  mobileMasked: string;
  realName?: string;
};
type DisabilityCertificationMaterialDto = {
  materialId: string;
  fileName: string;
  fileUrl: string;
  mimeType?: string;
  fileSize?: number;
  uploadedAt: string;
};
type DisabilityCertificationAuditStatusHistoryDto = {
  historyId: string;
  fromStatus?: SharedDisabilityCertificationAuditStatus | null;
  toStatus: SharedDisabilityCertificationAuditStatus;
  operatorId?: string | null;
  remark?: string | null;
  createdAt: string;
};
type DisabilityCertificationAuditLogEntryDto = {
  logId: string;
  operation: '用户提交残疾证审核' | '平台审核通过' | '平台审核驳回';
  operatorId?: string | null;
  remark?: string | null;
  createdAt: string;
};
type DisabilityCertificationAuditListItemDto = {
  auditTaskId: string;
  auditType: AuditType.DisabilityCertificate;
  applicationId: string;
  userId: string;
  applicant: DisabilityCertificationApplicantDto;
  disabilityType: string;
  disabilityLevel?: string;
  certificateNumberMasked: string;
  status: SharedDisabilityCertificationAuditStatus;
  submittedAt: string;
  latestUpdatedAt: string;
  reviewedAt?: string | null;
  reviewerId?: string | null;
  rejectReason?: string | null;
  riskResult?: string | null;
  materialCount: number;
};
type DisabilityCertificationAuditDetailDto = DisabilityCertificationAuditListItemDto & {
  certificateValidFrom?: string | null;
  certificateValidTo?: string | null;
  materials: DisabilityCertificationMaterialDto[];
  statusHistory: DisabilityCertificationAuditStatusHistoryDto[];
};
type DisabilityCertificationAuditActionResultDto = {
  auditTask: DisabilityCertificationAuditDetailDto;
};
type DisabilityCertificationAuditStatusCountsDto = {
  total: number;
  [AuditStatus.PlatformPending]: number;
  [AuditStatus.Approved]: number;
  [AuditStatus.Rejected]: number;
};
type DisabilityCertificationAuditListResponseDto = {
  items: DisabilityCertificationAuditListItemDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
  statusCounts: DisabilityCertificationAuditStatusCountsDto;
};
type DisabilityCertificationAuditLogsDto = {
  auditTaskId: string;
  applicant: DisabilityCertificationApplicantDto;
  logs: DisabilityCertificationAuditLogEntryDto[];
  pagination: {
    page: number;
    pageSize: number;
    totalItems: number;
    totalPages: number;
  };
};

export type DisabilityCertificationAuditStatus = 'pending_review' | 'approved' | 'rejected';
export type DisabilityCertificationAuditTabKey = 'pending' | 'all' | 'approved' | 'rejected';
export type DisabilityCertificationAuditReviewAction = 'approve' | 'reject';

export type DisabilityCertificationAuditRow = {
  key: string;
  applicantName: string;
  maskedMobile: string;
  maskedCertificateNumber: string;
  disabilityCategory: string;
  disabilityLevel: string;
  certificateValidUntil: string;
  submittedAt: string;
  status: DisabilityCertificationAuditStatus;
  reviewRemark: string;
};

export type DisabilityCertificationAuditDetail = DisabilityCertificationAuditRow & {
  applicantId: string;
  certificateIssuedAt: string;
  materialFileName: string;
  materialMimeType?: string;
  materialFileSizeText?: string;
  materialUploadedAt?: string;
  materialAccessStatus: 'pending_api';
  identityProofFileName: string;
  identityProofMimeType?: string;
  identityProofFileSizeText?: string;
  identityProofUploadedAt?: string;
  identityProofAccessStatus: 'pending_api';
  submittedChannel: string;
  certificationNote: string;
};

export type DisabilityCertificationAuditListQuery = {
  keyword?: string;
  status?: DisabilityCertificationAuditTabKey;
  disabilityCategory?: string;
  disabilityLevel?: string;
  dateRange?: [string, string] | null;
};

export type DisabilityCertificationAuditListResult = {
  rows: DisabilityCertificationAuditRow[];
  tabCounts: AdminTabCountMap<DisabilityCertificationAuditTabKey>;
};

export type DisabilityCertificationAuditAdapter = {
  list(query?: DisabilityCertificationAuditListQuery): Promise<DisabilityCertificationAuditListResult>;
  detail(certificationId: string): Promise<DisabilityCertificationAuditDetail>;
  approve(certificationId: string): Promise<DisabilityCertificationAuditDetail>;
  reject(certificationId: string): Promise<DisabilityCertificationAuditDetail>;
  logDetail(certificationId: string, query?: { page?: number; pageSize?: number }): Promise<ReviewLogDrawerDetail>;
};

type ApiResponseEnvelope<T> = {
  success: true;
  data: T;
};

type ApiErrorBody = {
  success?: false;
  message?: string | string[];
  error?: string;
  statusCode?: number;
};

export const DISABILITY_CERTIFICATION_AUDIT_SOURCE = 'api' as const;
export const DISABILITY_CERTIFICATION_AUDIT_DEV_FALLBACK = 'dev_mock_fixture_when_api_unavailable' as const;
export const DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X = 1180;
export const disabilityCertificationAuditApiEndpoints = {
  list: 'GET /api/v1/admin/disability-certification-audit-tasks',
  detail: 'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId',
  review: 'POST /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/reviews',
  logs: 'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/logs',
  statusHistory: 'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/status-history',
} as const;
export const DISABILITY_CERTIFICATION_AUDIT_REAL_API_CONTRACT = {
  source: DISABILITY_CERTIFICATION_AUDIT_SOURCE,
  auditType: 'shared_kernel_disability_certificate',
  listEndpoint: disabilityCertificationAuditApiEndpoints.list,
  detailEndpoint: disabilityCertificationAuditApiEndpoints.detail,
  logsEndpoint: disabilityCertificationAuditApiEndpoints.logs,
  reviewEndpoint: disabilityCertificationAuditApiEndpoints.review,
  statusHistoryEndpoint: disabilityCertificationAuditApiEndpoints.statusHistory,
  fallback: DISABILITY_CERTIFICATION_AUDIT_DEV_FALLBACK,
} as const;
export const DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT = DISABILITY_CERTIFICATION_AUDIT_REAL_API_CONTRACT;
export const ADMIN_SESSION_ACCOUNT_HEADER = 'x-admin-session-account-id';
const DEMO_ADMIN_SESSION_ACCOUNT_ID = 'platform-auditor-demo';
export const disabilityCertificationAuditTabs: Array<{ key: DisabilityCertificationAuditTabKey; label: string }> = [
  { key: 'pending', label: '待审核' },
  { key: 'all', label: '全部' },
  { key: 'approved', label: '已通过' },
  { key: 'rejected', label: '已驳回' },
];

export const disabilityCertificationStatusLabelMap: Record<DisabilityCertificationAuditStatus, string> = {
  pending_review: '待审核',
  approved: '已通过',
  rejected: '已驳回',
};

export const disabilityCertificationStatusMetaMap: Record<DisabilityCertificationAuditStatus, AdminStatusBadgeMeta> = {
  pending_review: {
    label: disabilityCertificationStatusLabelMap.pending_review,
    tone: 'warning',
    description: '真实审核任务待平台处理。',
  },
  approved: {
    label: disabilityCertificationStatusLabelMap.approved,
    tone: 'success',
    description: '真实审核任务已通过。',
  },
  rejected: {
    label: disabilityCertificationStatusLabelMap.rejected,
    tone: 'danger',
    description: '真实审核任务已驳回。',
  },
};

export function isPendingDisabilityCertificationAuditStatus(status: DisabilityCertificationAuditStatus) {
  return status === 'pending_review';
}

export function canReviewDisabilityCertificationAudit(
  certification: Pick<DisabilityCertificationAuditRow, 'status'> | null | undefined,
) {
  return !!certification && isPendingDisabilityCertificationAuditStatus(certification.status);
}

export function getDisabilityCertificationReviewActionState(
  certification: Pick<DisabilityCertificationAuditRow, 'key' | 'status'> | null | undefined,
  reviewingCertificationId: string | null,
) {
  const isReviewing = !!certification && reviewingCertificationId === certification.key;

  return {
    disabled: !canReviewDisabilityCertificationAudit(certification) || isReviewing,
    loading: isReviewing,
  };
}

export function buildDisabilityCertificationAuditTabCounts(
  rows: DisabilityCertificationAuditRow[],
): AdminTabCountMap<DisabilityCertificationAuditTabKey> {
  return {
    all: rows.length,
    pending: rows.filter((row) => isPendingDisabilityCertificationAuditStatus(row.status)).length,
    approved: rows.filter((row) => row.status === 'approved').length,
    rejected: rows.filter((row) => row.status === 'rejected').length,
  };
}

export function mapStatusCountsForTabs(
  statusCounts: DisabilityCertificationAuditStatusCountsDto,
): AdminTabCountMap<DisabilityCertificationAuditTabKey> {
  return {
    all: statusCounts.total,
    pending: statusCounts[AuditStatus.PlatformPending],
    approved: statusCounts[AuditStatus.Approved],
    rejected: statusCounts[AuditStatus.Rejected],
  };
}

export function getSafeDisabilityCertificationAuditErrorMessage(
  _error: unknown,
  fallback = '残疾证审核加载失败，请稍后重试',
) {
  return fallback;
}

export class DisabilityCertificationAuditApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
    this.name = 'DisabilityCertificationAuditApiError';
  }
}

function getApiBaseUrl() {
  const baseUrl = process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, '') ?? '';

  if (baseUrl.endsWith('/api/v1')) {
    return baseUrl.slice(0, -3);
  }

  return baseUrl;
}

function buildApiUrl(path: string) {
  return `${getApiBaseUrl()}${path}`;
}

function getAdminSessionAccountId() {
  return process.env.NEXT_PUBLIC_ADMIN_SESSION_ACCOUNT_ID ?? DEMO_ADMIN_SESSION_ACCOUNT_ID;
}

async function readErrorMessage(response: Response) {
  try {
    const body = (await response.json()) as ApiErrorBody;

    if (Array.isArray(body.message)) {
      return body.message.join('；');
    }

    return body.message ?? body.error ?? `请求失败（${response.status}）`;
  } catch {
    return `请求失败（${response.status}）`;
  }
}

function isApiResponseEnvelope<T>(value: unknown): value is ApiResponseEnvelope<T> {
  return (
    typeof value === 'object' &&
    value !== null &&
    'success' in value &&
    'data' in value &&
    (value as { success?: unknown }).success === true
  );
}

async function requestJson<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(buildApiUrl(path), {
    ...init,
    headers: {
      ...(init?.body ? { 'content-type': 'application/json' } : {}),
      ...init?.headers,
    },
  });

  if (!response.ok) {
    throw new DisabilityCertificationAuditApiError(await readErrorMessage(response), response.status);
  }

  const body = (await response.json()) as unknown;

  if (!isApiResponseEnvelope<T>(body)) {
    throw new DisabilityCertificationAuditApiError('接口响应格式错误：缺少 success/data 包裹', 502);
  }

  return body.data;
}

function padDatePart(value: number) {
  return String(value).padStart(2, '0');
}

function formatBusinessDateTime(value?: string | null) {
  if (!value) {
    return '-';
  }

  const date = new Date(value);
  if (!Number.isNaN(date.getTime())) {
    return [
      date.getFullYear(),
      padDatePart(date.getMonth() + 1),
      padDatePart(date.getDate()),
    ].join('-') + ` ${[
      padDatePart(date.getHours()),
      padDatePart(date.getMinutes()),
      padDatePart(date.getSeconds()),
    ].join(':')}`;
  }

  return value.replace('T', ' ').replace(/\.\d{3}Z$/, '').replace(/Z$/, '');
}

function formatFileSize(value?: number) {
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0) {
    return undefined;
  }

  if (value < 1024) {
    return `${value} B`;
  }

  if (value < 1024 * 1024) {
    return `${(value / 1024).toFixed(1)} KB`;
  }

  return `${(value / 1024 / 1024).toFixed(1)} MB`;
}

function toAuditStatus(status: SharedDisabilityCertificationAuditStatus | string): DisabilityCertificationAuditStatus {
  if (status === AuditStatus.PlatformPending || status === 'pending_review') {
    return 'pending_review';
  }

  if (status === AuditStatus.Approved || status === 'approved') {
    return 'approved';
  }

  if (status === AuditStatus.Rejected || status === 'rejected') {
    return 'rejected';
  }

  return 'pending_review';
}

function toApiStatus(tab?: DisabilityCertificationAuditTabKey) {
  if (tab === 'pending') {
    return AuditStatus.PlatformPending;
  }

  if (tab === 'approved') {
    return AuditStatus.Approved;
  }

  if (tab === 'rejected') {
    return AuditStatus.Rejected;
  }

  return null;
}

function toSharedReviewResult(action: DisabilityCertificationAuditReviewAction) {
  return action === 'approve' ? 'approved' : 'rejected';
}

const pendingDisabilityCertificationAuditFixtureDetails: DisabilityCertificationAuditDetail[] = [
  {
    key: 'disability-cert-1001',
    applicantId: 'candidate-1001',
    applicantName: '王明',
    maskedMobile: '138****2468',
    maskedCertificateNumber: '3101**********2468',
    disabilityCategory: '肢体残疾',
    disabilityLevel: '三级',
    certificateIssuedAt: '2024-03-12',
    certificateValidUntil: '2034-03-11',
    materialFileName: '残疾人证材料待 API 返回',
    materialAccessStatus: 'pending_api',
    identityProofFileName: '身份材料待 API 返回',
    identityProofAccessStatus: 'pending_api',
    submittedAt: '2026-07-01 09:16:00',
    submittedChannel: '小程序自助提交',
    status: 'pending_review',
    reviewRemark: 'API 未就绪，页面壳复用验证；等待审核接口接入后启用动作。',
    certificationNote: '当前不展示真实材料链接；材料文件、访问凭证和脱敏规则待 API 接入。',
  },
  {
    key: 'disability-cert-1002',
    applicantId: 'candidate-1002',
    applicantName: '李娜',
    maskedMobile: '139****1357',
    maskedCertificateNumber: '3205**********1357',
    disabilityCategory: '听力残疾',
    disabilityLevel: '四级',
    certificateIssuedAt: '2023-11-08',
    certificateValidUntil: '2033-11-07',
    materialFileName: '残疾人证材料待 API 返回',
    materialAccessStatus: 'pending_api',
    identityProofFileName: '身份材料待 API 返回',
    identityProofAccessStatus: 'pending_api',
    submittedAt: '2026-06-30 17:40:00',
    submittedChannel: '平台客服代录',
    status: 'approved',
    reviewRemark: '页面壳展示已通过样例，不代表真实审核状态机。',
    certificationNote: '当前不展示真实材料链接；后续接入 API 后以审核记录和材料访问字段为准。',
  },
  {
    key: 'disability-cert-1003',
    applicantId: 'candidate-1003',
    applicantName: '周岚',
    maskedMobile: '137****8642',
    maskedCertificateNumber: '3301**********8642',
    disabilityCategory: '视力残疾',
    disabilityLevel: '二级',
    certificateIssuedAt: '2021-05-20',
    certificateValidUntil: '2031-05-19',
    materialFileName: '残疾人证材料待 API 返回',
    materialAccessStatus: 'pending_api',
    identityProofFileName: '身份材料待 API 返回',
    identityProofAccessStatus: 'pending_api',
    submittedAt: '2026-06-29 11:22:00',
    submittedChannel: '小程序自助提交',
    status: 'rejected',
    reviewRemark: '材料过期样例；真实驳回原因需等待 API 返回。',
    certificationNote: '本 mock 仅用于页面结构验收；材料链接待真实文件服务和 API 契约接入。',
  },
];

function buildFilterOptions(field: 'disabilityCategory' | 'disabilityLevel') {
  return Array.from(new Set(pendingDisabilityCertificationAuditFixtureDetails.map((detail) => detail[field])))
    .filter(Boolean)
    .map((value) => ({ label: value, value }));
}

export const disabilityCertificationCategoryFilterOptions = buildFilterOptions('disabilityCategory');
export const disabilityCertificationLevelFilterOptions = buildFilterOptions('disabilityLevel');

function includesKeyword(values: string[], keyword?: string) {
  const normalizedKeyword = keyword?.trim().toLowerCase();

  if (!normalizedKeyword) {
    return true;
  }

  return values.some((value) => value.toLowerCase().includes(normalizedKeyword));
}

function inDateRange(submittedAt: string, dateRange?: [string, string] | null) {
  if (!dateRange) {
    return true;
  }

  const submittedDate = submittedAt.slice(0, 10);

  return submittedDate >= dateRange[0] && submittedDate <= dateRange[1];
}

function toRow(detail: DisabilityCertificationAuditDetail): DisabilityCertificationAuditRow {
  const {
    key,
    applicantName,
    maskedMobile,
    maskedCertificateNumber,
    disabilityCategory,
    disabilityLevel,
    certificateValidUntil,
    submittedAt,
    status,
    reviewRemark,
  } = detail;

  return {
    key,
    applicantName,
    maskedMobile,
    maskedCertificateNumber,
    disabilityCategory,
    disabilityLevel,
    certificateValidUntil,
    submittedAt,
    status,
    reviewRemark,
  };
}

export function mapListItemForDisplay(task: DisabilityCertificationAuditListItemDto): DisabilityCertificationAuditRow {
  return {
    key: task.auditTaskId,
    applicantName: task.applicant.realName ?? task.applicant.name,
    maskedMobile: task.applicant.mobileMasked,
    maskedCertificateNumber: task.certificateNumberMasked,
    disabilityCategory: task.disabilityType,
    disabilityLevel: task.disabilityLevel ?? '-',
    certificateValidUntil: '-',
    submittedAt: formatBusinessDateTime(task.submittedAt),
    status: toAuditStatus(task.status),
    reviewRemark: task.rejectReason ?? task.riskResult ?? '-',
  };
}

export function mapDetailForDisplay(task: DisabilityCertificationAuditDetailDto): DisabilityCertificationAuditDetail {
  const row = mapListItemForDisplay(task);
  const firstMaterial = task.materials[0];
  const identityMaterial = task.materials[1];
  const latestHistoryRemark = task.statusHistory.at(-1)?.remark ?? task.rejectReason ?? '-';

  return {
    ...row,
    applicantId: task.userId,
    certificateIssuedAt: task.certificateValidFrom ?? '-',
    certificateValidUntil: task.certificateValidTo ?? row.certificateValidUntil,
    materialFileName: firstMaterial?.fileName ?? '残疾人证材料待 API 返回',
    materialMimeType: firstMaterial?.mimeType,
    materialFileSizeText: formatFileSize(firstMaterial?.fileSize),
    materialUploadedAt: firstMaterial?.uploadedAt ? formatBusinessDateTime(firstMaterial.uploadedAt) : undefined,
    materialAccessStatus: 'pending_api',
    identityProofFileName: identityMaterial?.fileName ?? '身份材料待 API 返回',
    identityProofMimeType: identityMaterial?.mimeType,
    identityProofFileSizeText: formatFileSize(identityMaterial?.fileSize),
    identityProofUploadedAt: identityMaterial?.uploadedAt ? formatBusinessDateTime(identityMaterial.uploadedAt) : undefined,
    identityProofAccessStatus: 'pending_api',
    submittedChannel: '小程序自助提交',
    reviewRemark: latestHistoryRemark,
    certificationNote: '材料访问字段已由真实 API 返回文件元数据；页面当前不直出材料 URL。',
  };
}

function getStatusByTab(tab?: DisabilityCertificationAuditTabKey): DisabilityCertificationAuditStatus | null {
  if (tab === 'pending') {
    return 'pending_review';
  }

  if (tab === 'approved' || tab === 'rejected') {
    return tab;
  }

  return null;
}

function findMutableDetail(certificationId: string) {
  const detail = pendingDisabilityCertificationAuditFixtureDetails.find((item) => item.key === certificationId);

  if (!detail) {
    throw new Error('认证记录不存在');
  }

  return detail;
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

function buildReviewRequestInit(action: DisabilityCertificationAuditReviewAction): RequestInit {
  return {
    method: 'POST',
    headers: {
      [ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId(),
    },
    body: JSON.stringify({ result: toSharedReviewResult(action) }),
  };
}

export function mapLogDetailForDisplay(
  auditTaskId: string,
  detail: DisabilityCertificationAuditLogsDto,
  query: { page: number; pageSize: number },
  statusHistory: DisabilityCertificationAuditStatusHistoryDto[] = [],
): ReviewLogDrawerDetail {
  const logItems = detail.logs.map((log) => ({
    key: log.logId,
    operation: log.operation,
    time: formatBusinessDateTime(log.createdAt),
    remark: log.remark || '-',
  }));
  const historyItems = statusHistory.map((history) => ({
    key: `history-${history.historyId}`,
    operation: `状态变更：${disabilityCertificationStatusLabelMap[toAuditStatus(history.toStatus)]}`,
    time: formatBusinessDateTime(history.createdAt),
    remark: history.remark || '-',
  }));

  return {
    profileFields: [
      { key: 'applicantName', label: '姓名', value: detail.applicant.realName ?? detail.applicant.name },
      { key: 'maskedMobile', label: '手机号', value: detail.applicant.mobileMasked },
      { key: 'auditTaskId', label: '审核任务', value: auditTaskId, wide: true },
    ],
    logs: [...logItems, ...historyItems],
    pagination: {
      page: detail.pagination.page ?? query.page,
      pageSize: detail.pagination.pageSize ?? query.pageSize,
      total: detail.pagination.totalItems ?? detail.logs.length + statusHistory.length,
    },
  };
}

const devFallbackDisabilityCertificationAuditApi: DisabilityCertificationAuditAdapter = {
  async list(query = {}) {
    const rows = pendingDisabilityCertificationAuditFixtureDetails
      .filter((detail) =>
        includesKeyword(
          [detail.applicantName, detail.maskedMobile, detail.maskedCertificateNumber],
          query.keyword,
        ) &&
        (getStatusByTab(query.status) === null || detail.status === getStatusByTab(query.status)) &&
        (!query.disabilityCategory || detail.disabilityCategory === query.disabilityCategory) &&
        (!query.disabilityLevel || detail.disabilityLevel === query.disabilityLevel) &&
        inDateRange(detail.submittedAt, query.dateRange),
      )
      .map(toRow);

    return {
      rows,
      tabCounts: buildDisabilityCertificationAuditTabCounts(
        pendingDisabilityCertificationAuditFixtureDetails.map(toRow),
      ),
    };
  },

  async detail(certificationId) {
    return findMutableDetail(certificationId);
  },

  async approve(certificationId) {
    const detail = findMutableDetail(certificationId);

    if (!canReviewDisabilityCertificationAudit(detail)) {
      return detail;
    }

    detail.status = 'approved';
    detail.reviewRemark = '页面壳 mock 审核通过；真实接口接入后由 API 写入审核结果。';
    return detail;
  },

  async reject(certificationId) {
    const detail = findMutableDetail(certificationId);

    if (!canReviewDisabilityCertificationAudit(detail)) {
      return detail;
    }

    detail.status = 'rejected';
    detail.reviewRemark = '页面壳 mock 审核驳回；真实接口接入后由 API 写入驳回原因。';
    return detail;
  },

  async logDetail(certificationId) {
    const detail = findMutableDetail(certificationId);

    return {
      profileFields: [
        { key: 'applicantName', label: '姓名', value: detail.applicantName },
        { key: 'maskedMobile', label: '手机号', value: detail.maskedMobile },
        { key: 'maskedCertificateNumber', label: '证件号', value: detail.maskedCertificateNumber, wide: true },
      ],
      logs: [],
      pagination: {
        page: 1,
        pageSize: 10,
        total: 0,
      },
    };
  },
};

async function withDevFallback<T>(operation: () => Promise<T>, fallback: () => Promise<T>) {
  try {
    return await operation();
  } catch (error) {
    if (process.env.NODE_ENV !== 'production') {
      return fallback();
    }

    throw error;
  }
}

export const disabilityCertificationAuditApi: DisabilityCertificationAuditAdapter = {
  async list(query = {}) {
    return withDevFallback(
      async () => {
        const page = await requestJson<DisabilityCertificationAuditListResponseDto>(buildListPath(query));
        const rows = page.items.map(mapListItemForDisplay);

        return {
          rows,
          tabCounts: mapStatusCountsForTabs(page.statusCounts),
        };
      },
      () => devFallbackDisabilityCertificationAuditApi.list(query),
    );
  },

  async detail(certificationId) {
    return withDevFallback(
      async () => {
        const detail = await requestJson<DisabilityCertificationAuditDetailDto>(
          `/api/v1/admin/disability-certification-audit-tasks/${encodeURIComponent(certificationId)}`,
        );

        return mapDetailForDisplay(detail);
      },
      () => devFallbackDisabilityCertificationAuditApi.detail(certificationId),
    );
  },

  async approve(certificationId) {
    const result = await requestJson<DisabilityCertificationAuditActionResultDto>(
      `/api/v1/admin/disability-certification-audit-tasks/${encodeURIComponent(certificationId)}/reviews`,
      buildReviewRequestInit('approve'),
    );

    return mapDetailForDisplay(result.auditTask);
  },

  async reject(certificationId) {
    const result = await requestJson<DisabilityCertificationAuditActionResultDto>(
      `/api/v1/admin/disability-certification-audit-tasks/${encodeURIComponent(certificationId)}/reviews`,
      buildReviewRequestInit('reject'),
    );

    return mapDetailForDisplay(result.auditTask);
  },

  async logDetail(certificationId, query = {}) {
    const page = query.page ?? 1;
    const pageSize = query.pageSize ?? 10;

    return withDevFallback(
      async () => {
        const logs = await requestJson<DisabilityCertificationAuditLogsDto>(
          `/api/v1/admin/disability-certification-audit-tasks/${encodeURIComponent(certificationId)}/logs?page=${page}&pageSize=${pageSize}`,
        );
        const statusHistory = await requestJson<DisabilityCertificationAuditStatusHistoryDto[]>(
          `/api/v1/admin/disability-certification-audit-tasks/${encodeURIComponent(certificationId)}/status-history`,
        );

        return mapLogDetailForDisplay(certificationId, logs, { page, pageSize }, statusHistory);
      },
      () => devFallbackDisabilityCertificationAuditApi.logDetail(certificationId, { page, pageSize }),
    );
  },
};
