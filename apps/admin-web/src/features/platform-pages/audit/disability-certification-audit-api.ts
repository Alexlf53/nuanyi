'use client';

import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';
import type { AdminTabCountMap } from '../shared/admin-tabs';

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
  materialAccessStatus: 'pending_api';
  identityProofFileName: string;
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

export type DisabilityCertificationAuditAdapter = {
  list(query?: DisabilityCertificationAuditListQuery): Promise<DisabilityCertificationAuditRow[]>;
  detail(certificationId: string): Promise<DisabilityCertificationAuditDetail>;
  approve(certificationId: string): Promise<DisabilityCertificationAuditDetail>;
  reject(certificationId: string): Promise<DisabilityCertificationAuditDetail>;
};

export const DISABILITY_CERTIFICATION_AUDIT_SOURCE = 'mock_shell' as const;
export const DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X = 1180;
export const DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT = {
  source: DISABILITY_CERTIFICATION_AUDIT_SOURCE,
  auditType: 'pending_shared_kernel_contract',
  listEndpoint: 'pending_api_contract',
  detailEndpoint: 'pending_api_contract',
  logsEndpoint: 'pending_api_contract',
  reviewEndpoint: 'pending_api_contract',
  rbac: 'pending_rbac_contract',
  materialAccess: 'pending_file_contract',
  logPagination: 'pending_log_contract',
} as const;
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
    description: '页面壳 mock 状态：待真实残疾证审核 API 接入。',
  },
  approved: {
    label: disabilityCertificationStatusLabelMap.approved,
    tone: 'success',
    description: '页面壳 mock 状态：不代表真实审核状态机。',
  },
  rejected: {
    label: disabilityCertificationStatusLabelMap.rejected,
    tone: 'danger',
    description: '页面壳 mock 状态：真实驳回原因需等待 API 返回。',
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

export function getSafeDisabilityCertificationAuditErrorMessage(
  _error: unknown,
  fallback = '残疾证审核加载失败，请稍后重试',
) {
  return fallback;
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

export const disabilityCertificationAuditApi: DisabilityCertificationAuditAdapter = {
  async list(query = {}) {
    return pendingDisabilityCertificationAuditFixtureDetails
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
};
