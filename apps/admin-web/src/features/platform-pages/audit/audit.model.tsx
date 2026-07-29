'use client';

import { AuditStatus, auditStatusMeta } from '@nuanyi/shared-kernel';
import { canUseAuditReviewPermission, type AdminPermissionSession } from '../shared/admin-permission-facade';
import type { AdminStatusBadgeMeta } from '../shared/admin-status-badge';

// 企业入驻审核运行时数据只允许来自真实 API；这里仅保留页面展示字段、筛选规则和共享状态 code 映射。
export type CompanyOnboardingReviewStatus =
  | AuditStatus.PlatformPending
  | AuditStatus.RiskReview
  | AuditStatus.Approved
  | AuditStatus.Rejected;

export type CompanyOnboardingTabKey = 'pending' | 'all';

export type CompanyOnboardingAuditPolicy = {
  enableThirdPartyVerification: boolean;
  enablePlatformAudit: boolean;
};

export const companyOnboardingAuditPolicy: CompanyOnboardingAuditPolicy = {
  enableThirdPartyVerification: process.env.NEXT_PUBLIC_ENABLE_THIRD_PARTY_VERIFICATION === 'true',
  enablePlatformAudit: process.env.NEXT_PUBLIC_ENABLE_PLATFORM_AUDIT !== 'false',
};

export function resolveCompanyOnboardingAuditPolicy(
  value?: Partial<CompanyOnboardingAuditPolicy> | null,
): CompanyOnboardingAuditPolicy {
  return {
    enableThirdPartyVerification:
      value?.enableThirdPartyVerification ?? companyOnboardingAuditPolicy.enableThirdPartyVerification,
    enablePlatformAudit: value?.enablePlatformAudit ?? companyOnboardingAuditPolicy.enablePlatformAudit,
  };
}

export function getCompanyOnboardingAuditPolicySummary(policy: CompanyOnboardingAuditPolicy) {
  const thirdPartyLabel = policy.enableThirdPartyVerification ? '第三方认证开启' : '第三方认证关闭';
  const platformLabel = policy.enablePlatformAudit ? '平台审核开启' : '平台审核关闭';

  return `${thirdPartyLabel} · ${platformLabel}`;
}

// 行业/企业性质选项临时镜像企业端 PRD 与字段契约；真实来源后续应迁移到 API/shared-kernel 的共享 schema。
export const companyIndustryValues = [
  '互联网/软件/信息技术',
  '电子/通信/半导体',
  '制造业',
  '贸易/批发/零售',
  '物流/仓储/运输',
  '金融',
  '房地产/建筑/物业',
  '教育培训',
  '医疗健康',
  '生活服务',
  '餐饮/酒店/旅游',
  '文化传媒/广告',
  '专业服务',
  '能源/环保',
  '政府/公共事业',
  '农林牧渔',
  '其他',
] as const;

export const companyNatureValues = [
  '民营企业',
  '国有企业',
  '外资企业',
  '中外合资',
  '上市公司',
  '事业单位',
  '社会组织',
  '个体工商户',
  '其他',
] as const;

export type CompanyIndustry = (typeof companyIndustryValues)[number];
export type CompanyNature = (typeof companyNatureValues)[number];

export const companyIndustryOptions = companyIndustryValues.map((value) => ({ label: value, value }));
export const companyNatureOptions = companyNatureValues.map((value) => ({ label: value, value }));

export const accessibilityTagValues = [
  '可远程',
  '无障碍办公',
  '弹性沟通',
  '接受听障',
  '岗位适配评估',
  '接受肢体障碍',
  '辅助设备',
  '就近岗位',
  '可短时班',
  '辅助就业',
  '岗位陪跑',
  '办公支持',
] as const;

export type AccessibilityTag = (typeof accessibilityTagValues)[number];

export const accessibilityTagOptions = accessibilityTagValues.map((value) => ({ label: value, value }));

export type CompanyOnboardingReviewRow = {
  key: string;
  companyName: string;
  companyShortName: string;
  legalPerson: string;
  creditCode: string;
  logoFileName: string;
  logoMaterialId?: string;
  logoUrl?: string;
  industry: CompanyIndustry;
  companyNature: CompanyNature;
  registeredAddress: string;
  accessibilityTags: AccessibilityTag[];
  recruitmentContactName: string;
  recruitmentContactMobile: string;
  landlinePhone: string;
  wechatId: string;
  contactEmail: string;
  submittedAt: string;
  submittedDate: string;
  status: CompanyOnboardingReviewStatus;
  businessLicenseFileName: string;
  businessLicenseMaterialId?: string;
  auditPolicy: CompanyOnboardingAuditPolicy;
  auditPolicySummary: string;
  thirdPartyResult: string;
  riskResult: string;
  rejectReason?: string;
};

export type CompanyOnboardingDetailField = {
  label: string;
  key: keyof CompanyOnboardingReviewRow;
  span?: number;
  type?: 'file' | 'logo' | 'optional' | 'status' | 'tags';
};

export const companyOnboardingDetailSections: Array<{
  title: string;
  fields: CompanyOnboardingDetailField[];
}> = [
  {
    title: '审核信息',
    fields: [
      { label: '风控结果', key: 'riskResult', span: 2 },
      { label: '审核策略', key: 'auditPolicySummary', span: 2 },
    ],
  },
  {
    title: '基本信息',
    fields: [
      { label: '公司 Logo', key: 'logoFileName', span: 2, type: 'logo' },
      { label: '公司全称', key: 'companyName' },
      { label: '公司简称', key: 'companyShortName' },
      { label: '法人姓名', key: 'legalPerson' },
      { label: '统一社会信用代码', key: 'creditCode' },
      { label: '行业', key: 'industry' },
      { label: '公司性质/形式', key: 'companyNature' },
      { label: '注册地址', key: 'registeredAddress' },
      { label: '无障碍办公标签', key: 'accessibilityTags', type: 'tags' },
    ],
  },
  {
    title: '联系信息',
    fields: [
      { label: '招聘联系人', key: 'recruitmentContactName' },
      { label: '招聘联系人手机号', key: 'recruitmentContactMobile' },
      { label: '联系座机号', key: 'landlinePhone' },
      { label: '微信号', key: 'wechatId' },
      { label: '联系邮箱', key: 'contactEmail' },
    ],
  },
  {
    title: '证照信息/材料信息',
    fields: [
      { label: '营业执照照片/文件', key: 'businessLicenseFileName', span: 2, type: 'file' },
      { label: '驳回原因', key: 'rejectReason', span: 2, type: 'optional' },
    ],
  },
];

export const companyOnboardingTabs: Array<{ key: CompanyOnboardingTabKey; label: string }> = [
  { key: 'pending', label: '待审核' },
  { key: 'all', label: '全部' },
];

export function getCompanyOnboardingStatusLabel(status: CompanyOnboardingReviewStatus) {
  const label = auditStatusMeta[status]?.label ?? '平台待审核';

  return label === '审核通过' || label === '审核驳回' ? `平台${label}` : label;
}

export function getCompanyOnboardingStatusMeta(status: CompanyOnboardingReviewStatus): AdminStatusBadgeMeta {
  const meta = auditStatusMeta[status];

  return {
    label: getCompanyOnboardingStatusLabel(status),
    tone: meta?.tone ?? 'default',
    description: meta?.description,
  };
}

export function canApproveCompany(
  status: CompanyOnboardingReviewStatus,
  session?: AdminPermissionSession | null,
) {
  return canUseAuditReviewPermission(session) && (
    status === AuditStatus.PlatformPending || status === AuditStatus.Rejected
  );
}

export function canRejectCompany(
  status: CompanyOnboardingReviewStatus,
  session?: AdminPermissionSession | null,
) {
  return canUseAuditReviewPermission(session) && status === AuditStatus.PlatformPending;
}

export function filterCompanyOnboardingRows(
  rows: CompanyOnboardingReviewRow[],
  tabKey: CompanyOnboardingTabKey,
) {
  if (tabKey === 'pending') {
    return rows.filter((row) => row.status === AuditStatus.PlatformPending);
  }

  return rows;
}

export function getCompanyOnboardingDetailSections(company: CompanyOnboardingReviewRow) {
  return companyOnboardingDetailSections.map((section) => {
    if (section.title !== '证照信息/材料信息') {
      return section;
    }

    const fields = [...section.fields];
    const insertAt = fields.findIndex((field) => field.key === 'rejectReason');
    const extraFields: CompanyOnboardingDetailField[] = [];

    if (company.auditPolicy.enableThirdPartyVerification) {
      extraFields.push({ label: '第三方认证结果', key: 'thirdPartyResult', span: 2 });
    }

    if (insertAt >= 0) {
      fields.splice(insertAt, 0, ...extraFields);
    } else {
      fields.push(...extraFields);
    }

    return { ...section, fields };
  });
}

export function searchCompanyOnboardingRows(
  rows: CompanyOnboardingReviewRow[],
  keyword: string,
  submittedDateRange?: [string, string] | null,
) {
  const normalizedKeyword = keyword.trim().toLowerCase();
  const dateFilteredRows = submittedDateRange
    ? rows.filter((row) => row.submittedDate >= submittedDateRange[0] && row.submittedDate <= submittedDateRange[1])
    : rows;

  if (!normalizedKeyword) {
    return dateFilteredRows;
  }

  return dateFilteredRows.filter((row) =>
    [
      row.companyName,
      row.companyShortName,
      row.creditCode,
      row.recruitmentContactName,
      row.recruitmentContactMobile,
      row.landlinePhone,
      row.wechatId,
      row.contactEmail,
    ].some((value) => value.toLowerCase().includes(normalizedKeyword)),
  );
}
