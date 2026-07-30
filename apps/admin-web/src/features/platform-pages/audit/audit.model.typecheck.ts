import {
  accessibilityTagValues,
  canApproveCompany,
  canRejectCompany,
  companyOnboardingTabs,
  companyOnboardingAuditPolicy,
  companyOnboardingDetailSections,
  filterCompanyOnboardingRows,
  searchCompanyOnboardingRows,
} from './audit.model';
import { companyOnboardingApiEndpoints } from './company-onboarding-api';
import { AuditStatus, PlatformPermissionCode } from '@nuanyi/shared-kernel';
import type { CompanyOnboardingReviewRow, CompanyOnboardingTabKey } from './audit.model';
import type {
  CompanyOnboardingApiAdapter,
} from './company-onboarding-api';
import {
  COMPANY_AUDIT_STATUS_RENDER_MODE,
  COMPANY_AUDIT_TABLE_SCROLL_X,
} from './company-audit-table';

const requiredTabs = ['pending', 'all'] as const satisfies readonly CompanyOnboardingTabKey[];
const tabKeys = companyOnboardingTabs.map((tab) => tab.key);

requiredTabs.forEach((tabKey) => {
  if (!tabKeys.includes(tabKey)) {
    throw new Error(`Company onboarding tab is missing: ${tabKey}`);
  }
});

if (
  tabKeys.length !== requiredTabs.length ||
  tabKeys.includes('approved' as CompanyOnboardingTabKey) ||
  tabKeys.includes('rejected' as CompanyOnboardingTabKey)
) {
  throw new Error('Company onboarding tabs must only expose pending/all.');
}

if (COMPANY_AUDIT_STATUS_RENDER_MODE !== 'dot_text') {
  throw new Error('Company onboarding table status must render as dot plus text, not colorful tags.');
}

if (COMPANY_AUDIT_TABLE_SCROLL_X < 1200) {
  throw new Error('Company onboarding table must keep horizontal scroll width for narrow screens.');
}

const fixtureRows: CompanyOnboardingReviewRow[] = [
  {
    auditPolicy: {
      enableThirdPartyVerification: false,
      enablePlatformAudit: true,
    },
    auditPolicySummary: '第三方认证关闭 · 平台审核开启',
    key: 'audit-company-1',
    companyName: '测试企业有限公司',
    companyShortName: '测试企业',
    creditCode: '91310000TEST000001',
    logoFileName: '测试企业 Logo.png',
    logoUrl: 'https://assets.example.com/company-logo-1.png',
    industry: '互联网/软件/信息技术',
    companyNature: '民营企业',
    registeredAddress: '上海市测试路 1 号',
    accessibilityTags: ['可远程'],
    recruitmentContactName: '测试招聘联系人',
    recruitmentContactMobile: '13100008888',
    wechatId: 'test-recruiter',
    contactEmail: 'recruiter@test.example',
    submittedAt: '2026-06-29 13:50:00',
    submittedDate: '2026-06-29',
    status: AuditStatus.PlatformPending,
    legalPerson: '测试法人',
    businessLicenseFileName: '测试营业执照.png',
    businessLicenseUrl: 'https://assets.example.com/company-license-1.png',
    thirdPartyResult: '测试第三方认证结果',
    riskResult: '测试风控结果',
  },
  {
    auditPolicy: {
      enableThirdPartyVerification: false,
      enablePlatformAudit: true,
    },
    auditPolicySummary: '第三方认证关闭 · 平台审核开启',
    key: 'audit-company-2',
    companyName: '已通过企业有限公司',
    companyShortName: '已通过企业',
    creditCode: '91310000TEST000002',
    logoFileName: '已通过企业 Logo.png',
    logoUrl: 'https://assets.example.com/company-logo-2.png',
    industry: '专业服务',
    companyNature: '民营企业',
    registeredAddress: '上海市测试路 2 号',
    accessibilityTags: ['无障碍办公'],
    recruitmentContactName: '通过联系人',
    recruitmentContactMobile: '13200008888',
    wechatId: 'approved-recruiter',
    contactEmail: 'approved@test.example',
    submittedAt: '2026-06-29 13:51:00',
    submittedDate: '2026-06-29',
    status: AuditStatus.Approved,
    legalPerson: '通过法人',
    businessLicenseFileName: '已通过营业执照.png',
    businessLicenseUrl: 'https://assets.example.com/company-license-2.png',
    thirdPartyResult: '测试第三方认证结果',
    riskResult: '测试风控结果',
  },
  {
    auditPolicy: {
      enableThirdPartyVerification: false,
      enablePlatformAudit: true,
    },
    auditPolicySummary: '第三方认证关闭 · 平台审核开启',
    key: 'audit-company-3',
    companyName: '已驳回企业有限公司',
    companyShortName: '已驳回企业',
    creditCode: '91310000TEST000003',
    logoFileName: '已驳回企业 Logo.png',
    logoUrl: 'https://assets.example.com/company-logo-3.png',
    industry: '生活服务',
    companyNature: '社会组织',
    registeredAddress: '上海市测试路 3 号',
    accessibilityTags: ['辅助就业'],
    recruitmentContactName: '驳回联系人',
    recruitmentContactMobile: '13300008888',
    wechatId: 'rejected-recruiter',
    contactEmail: 'rejected@test.example',
    submittedAt: '2026-06-29 13:52:00',
    submittedDate: '2026-06-29',
    status: AuditStatus.Rejected,
    legalPerson: '驳回法人',
    businessLicenseFileName: '已驳回营业执照.png',
    businessLicenseUrl: 'https://assets.example.com/company-license-3.png',
    thirdPartyResult: '测试第三方认证结果',
    riskResult: '测试风控结果',
    rejectReason: '测试驳回原因',
  },
  {
    auditPolicy: {
      enableThirdPartyVerification: false,
      enablePlatformAudit: false,
    },
    auditPolicySummary: '第三方认证关闭 · 平台审核关闭',
    key: 'audit-company-direct-approved',
    companyName: '免平台审核企业有限公司',
    companyShortName: '免平台审核企业',
    creditCode: '91310000TEST000004',
    logoFileName: '免平台审核企业 Logo.png',
    logoUrl: 'https://assets.example.com/company-logo-4.png',
    industry: '教育培训',
    companyNature: '民营企业',
    registeredAddress: '上海市测试路 4 号',
    accessibilityTags: ['岗位适配评估'],
    recruitmentContactName: '免审联系人',
    recruitmentContactMobile: '13400008888',
    wechatId: 'direct-approved-recruiter',
    contactEmail: 'direct-approved@test.example',
    submittedAt: '2026-06-29 13:53:00',
    submittedDate: '2026-06-29',
    status: AuditStatus.Approved,
    legalPerson: '免审法人',
    businessLicenseFileName: '免审营业执照.png',
    businessLicenseUrl: 'https://assets.example.com/company-license-4.png',
    thirdPartyResult: 'P0 未启用第三方认证',
    riskResult: 'P0 企业入驻不进入风控复核',
  },
];

if (companyOnboardingAuditPolicy.enableThirdPartyVerification !== false) {
  throw new Error('Company onboarding P0 must default enableThirdPartyVerification to false.');
}

if (typeof companyOnboardingAuditPolicy.enablePlatformAudit !== 'boolean') {
  throw new Error('Company onboarding audit policy must expose enablePlatformAudit as a boolean.');
}

const pendingRows = filterCompanyOnboardingRows(fixtureRows, 'pending');
const auditReviewSession = { permissions: [PlatformPermissionCode.AuditReview] };
if (!pendingRows.every((row) => canApproveCompany(row.status, auditReviewSession) && canRejectCompany(row.status, auditReviewSession))) {
  throw new Error('Pending company onboarding rows must be approvable and rejectable in mock UI.');
}

if (!pendingRows.every((row) => row.status === AuditStatus.PlatformPending)) {
  throw new Error('Pending tab must only include platform_pending in P0, not risk_review or direct approved rows.');
}

if (canApproveCompany(AuditStatus.RiskReview, auditReviewSession) || canRejectCompany(AuditStatus.RiskReview, auditReviewSession)) {
  throw new Error('Company onboarding P0 must not expose risk_review as a main review action state.');
}

const allRows = filterCompanyOnboardingRows(fixtureRows, 'all');
if (allRows.length !== fixtureRows.length) {
  throw new Error('All tab must include every current company onboarding status row.');
}

const searchRows = searchCompanyOnboardingRows(fixtureRows, '测试企业');
if (!searchRows.some((row) => row.companyShortName === '测试企业')) {
  throw new Error('Company onboarding search must include company short name.');
}

const emailPattern = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
if (!fixtureRows.every((row) => emailPattern.test(row.contactEmail))) {
  throw new Error('Company onboarding mock rows must use valid contactEmail values.');
}

const allowedAccessibilityTags = new Set(accessibilityTagValues);
if (
  !fixtureRows.every((row) =>
    row.accessibilityTags.every((tag) => allowedAccessibilityTags.has(tag)),
  )
) {
  throw new Error('Company onboarding accessibility tags must come from fixed field options.');
}

const requiredApiEndpointKeys = ['list', 'detail', 'review', 'logs'] as const;
requiredApiEndpointKeys.forEach((action) => {
  if (!companyOnboardingApiEndpoints[action]) {
    throw new Error(`Company onboarding API endpoint boundary is missing action: ${action}`);
  }
});

const expectedCompanyOnboardingApiEndpoints = {
  list: 'GET /api/v1/admin/audit-tasks?auditType=company_onboarding',
  detail: 'GET /api/v1/admin/audit-tasks/:auditTaskId',
  review: 'POST /api/v1/admin/audit-tasks/:auditTaskId/reviews',
  logs: 'GET /api/v1/admin/audit-tasks/:auditTaskId/logs',
} as const satisfies typeof companyOnboardingApiEndpoints;

requiredApiEndpointKeys.forEach((action) => {
  if (companyOnboardingApiEndpoints[action] !== expectedCompanyOnboardingApiEndpoints[action]) {
    throw new Error(`Company onboarding API endpoint contract drifted: ${action}`);
  }
});

const requiredApiActions = ['list', 'detail', 'approve', 'reject', 'logDetail'] as const;
const adapterActionNames = requiredApiActions satisfies readonly (keyof CompanyOnboardingApiAdapter)[];
requiredApiActions.forEach((action) => {
  if (!adapterActionNames.includes(action)) {
    throw new Error(`Company onboarding API adapter boundary is missing action: ${action}`);
  }
});

if (adapterActionNames.length !== requiredApiActions.length) {
  throw new Error('Company onboarding API adapter type guard is invalid.');
}

type ApiResponseEnvelope<T> = {
  success: true;
  data: T;
};

const listEnvelope = {
  success: true,
  data: {
    items: fixtureRows,
    pagination: {
      page: 1,
      pageSize: 10,
      total: fixtureRows.length,
      totalPages: 1,
    },
  },
} satisfies ApiResponseEnvelope<{
  items: CompanyOnboardingReviewRow[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages?: number;
  };
}>;

if (!listEnvelope.success || listEnvelope.data.items.length !== fixtureRows.length) {
  throw new Error('Company onboarding adapter must read API success/data.items response envelope.');
}

const businessDateTimePattern = /^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/;
if (!fixtureRows.every((row) => businessDateTimePattern.test(row.submittedAt))) {
  throw new Error('Company onboarding business time must use YYYY-MM-DD HH:mm:ss.');
}

const detailSectionTitles = companyOnboardingDetailSections.map((section) => section.title);
if (detailSectionTitles.includes('审核信息')) {
  throw new Error('Company onboarding detail must not show a standalone audit information card.');
}

if (detailSectionTitles[0] !== '证照信息') {
  throw new Error('Company onboarding certificate information must appear before basic information.');
}

const certificateSection = companyOnboardingDetailSections.find((section) => section.title === '证照信息');
const certificateFieldLabels = certificateSection?.fields.map((field) => field.label) ?? [];
if (certificateFieldLabels.includes('驳回原因')) {
  throw new Error('Company onboarding detail must not display a read-only reject reason.');
}

const contactSection = companyOnboardingDetailSections.find((section) => section.title === '联系信息');
if (contactSection?.fields.some((field) => field.key === 'landlinePhone')) {
  throw new Error('Company onboarding detail must not display the retired landline phone field.');
}

const directApprovedRows = fixtureRows.filter((row) => row.auditPolicy.enablePlatformAudit === false);
if (!directApprovedRows.every((row) => row.status === AuditStatus.Approved)) {
  throw new Error('When platform audit is disabled, submitted company onboarding rows may be directly approved.');
}

const logEnvelope = {
  success: true,
  data: {
    profile: {
      adminMobile: '13100008888',
      unifiedSocialCreditCode: '91310000TEST000001',
      companyName: '测试企业有限公司',
    },
    logs: [
      {
        operation: '企业提交审核',
        time: '2026-06-29 13:50:00',
        remark: '-',
      },
    ],
    pagination: {
      page: 1,
      pageSize: 10,
      total: 1,
    },
  },
} satisfies ApiResponseEnvelope<{
  profile: {
    adminMobile: string;
    unifiedSocialCreditCode: string;
    companyName: string;
  };
  logs: Array<{
    operation: string;
    time: string;
    remark: string;
  }>;
  pagination: {
    page: number;
    pageSize: number;
    total: number;
  };
}>;

if (!businessDateTimePattern.test(logEnvelope.data.logs[0].time)) {
  throw new Error('Company onboarding log time must use YYYY-MM-DD HH:mm:ss.');
}

if (companyOnboardingApiEndpoints.review !== 'POST /api/v1/admin/audit-tasks/:auditTaskId/reviews') {
  throw new Error('Company onboarding review endpoint contract drifted.');
}
