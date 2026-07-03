import type { ReviewLogDrawerDetail } from '../shared/review-log-drawer';
import { buildDisabilityCertificationAuditTabCounts } from './disability-certification-audit-policy';
import { toRow } from './disability-certification-audit-mapper';
import type {
  DisabilityCertificationAuditAdapter,
  DisabilityCertificationAuditDetail,
  DisabilityCertificationAuditStatus,
  DisabilityCertificationAuditTabKey,
} from './disability-certification-audit-types';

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

export const devFallbackDisabilityCertificationAuditReadApi: Pick<
  DisabilityCertificationAuditAdapter,
  'list' | 'detail' | 'logDetail'
> = {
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

  async logDetail(certificationId): Promise<ReviewLogDrawerDetail> {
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
