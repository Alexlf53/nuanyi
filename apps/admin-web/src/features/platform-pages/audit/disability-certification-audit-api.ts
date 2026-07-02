'use client';

import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';

export type DisabilityCertificationAuditStatus = 'pending_review' | 'approved' | 'rejected';
export type DisabilityCertificationAuditTabKey = 'pending' | 'all';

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
  materialFileUrl: string;
  identityProofFileName: string;
  identityProofFileUrl: string;
  submittedChannel: string;
  certificationNote: string;
};

export type DisabilityCertificationAuditListQuery = {
  keyword?: string;
  status?: DisabilityCertificationAuditTabKey;
  dateRange?: [string, string] | null;
};

export type DisabilityCertificationAuditAdapter = {
  list(query?: DisabilityCertificationAuditListQuery): Promise<DisabilityCertificationAuditRow[]>;
  detail(certificationId: string): Promise<DisabilityCertificationAuditDetail>;
};

export const DISABILITY_CERTIFICATION_AUDIT_SOURCE = 'mock_shell' as const;
export const DISABILITY_CERTIFICATION_AUDIT_TABLE_SCROLL_X = 1180;
export const disabilityCertificationAuditTabs: Array<{ key: DisabilityCertificationAuditTabKey; label: string }> = [
  { key: 'pending', label: '待审核' },
  { key: 'all', label: '全部' },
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
    description: '页面壳 mock 状态：待真实残疾人认证审核 API 接入。',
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

const disabilityCertificationAuditDetails: DisabilityCertificationAuditDetail[] = [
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
    materialFileName: '王明残疾人证.pdf',
    materialFileUrl: 'https://assets.nuanyi.local/disability-certifications/wangming.pdf',
    identityProofFileName: '身份证明-已脱敏.png',
    identityProofFileUrl: 'https://assets.nuanyi.local/disability-certifications/wangming-id.png',
    submittedAt: '2026-07-01 09:16:00',
    submittedChannel: '小程序自助提交',
    status: 'pending_review',
    reviewRemark: 'API 未就绪，页面壳复用验证；等待审核接口接入后启用动作。',
    certificationNote: '证明材料清晰，证件号仅展示脱敏字段。',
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
    materialFileName: '李娜残疾人证.pdf',
    materialFileUrl: 'https://assets.nuanyi.local/disability-certifications/lina.pdf',
    identityProofFileName: '身份证明-已脱敏.png',
    identityProofFileUrl: 'https://assets.nuanyi.local/disability-certifications/lina-id.png',
    submittedAt: '2026-06-30 17:40:00',
    submittedChannel: '平台客服代录',
    status: 'approved',
    reviewRemark: '页面壳展示已通过样例，不代表真实审核状态机。',
    certificationNote: '后续接入 API 后以审核记录为准。',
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
    materialFileName: '周岚残疾人证.pdf',
    materialFileUrl: 'https://assets.nuanyi.local/disability-certifications/zhoulan.pdf',
    identityProofFileName: '身份证明-已脱敏.png',
    identityProofFileUrl: 'https://assets.nuanyi.local/disability-certifications/zhoulan-id.png',
    submittedAt: '2026-06-29 11:22:00',
    submittedChannel: '小程序自助提交',
    status: 'rejected',
    reviewRemark: '材料过期样例；真实驳回原因需等待 API 返回。',
    certificationNote: '本 mock 仅用于页面结构验收。',
  },
];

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

export const disabilityCertificationAuditApi: DisabilityCertificationAuditAdapter = {
  async list(query = {}) {
    return disabilityCertificationAuditDetails
      .filter((detail) =>
        includesKeyword(
          [detail.applicantName, detail.maskedMobile, detail.maskedCertificateNumber],
          query.keyword,
        ) &&
        (query.status !== 'pending' || detail.status === 'pending_review') &&
        inDateRange(detail.submittedAt, query.dateRange),
      )
      .map(toRow);
  },

  async detail(certificationId) {
    const detail = disabilityCertificationAuditDetails.find((item) => item.key === certificationId);

    if (!detail) {
      throw new Error('认证记录不存在');
    }

    return detail;
  },
};
