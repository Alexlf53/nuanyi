import { readFileSync } from 'node:fs';
import {
  buildDisabilityCertificationAuditTabCounts,
  canReviewDisabilityCertificationAudit,
  DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT,
  DISABILITY_CERTIFICATION_AUDIT_SOURCE,
  disabilityCertificationAuditApi,
  disabilityCertificationAuditTabs,
  disabilityCertificationCategoryFilterOptions,
  disabilityCertificationLevelFilterOptions,
  getDisabilityCertificationReviewActionState,
  getSafeDisabilityCertificationAuditErrorMessage,
  isPendingDisabilityCertificationAuditStatus,
  disabilityCertificationStatusLabelMap,
  disabilityCertificationStatusMetaMap,
} from './disability-certification-audit-api';
import { adminRouteMeta, adminMenuRouteItems } from '../../admin-shell';

const pageSource = readFileSync(
  new URL('./disability-certification-audit-page.tsx', import.meta.url),
  'utf8',
);
const adapterSource = readFileSync(
  new URL('./disability-certification-audit-api.ts', import.meta.url),
  'utf8',
);
const displaySource = readFileSync(
  new URL('./disability-certification-audit-display.tsx', import.meta.url),
  'utf8',
);

if (pageSource.includes('fetch(') || pageSource.includes('/api/v1')) {
  throw new Error('Disability certification audit page must not fetch directly; API boundary belongs in adapter.');
}

if (adapterSource.includes('/api/v1')) {
  throw new Error('Disability certification audit adapter must not define real API endpoints before the contract lands.');
}

if (!pageSource.includes('ReviewDetailSections') || !displaySource.includes('ReviewDetailText')) {
  throw new Error('Disability certification detail must reuse shared review detail display components.');
}

if (!pageSource.includes('buildDisabilityCertificationDetailSections') || !displaySource.includes('ReviewDetailSection')) {
  throw new Error('Disability certification detail section configuration must stay in display adapter boundary.');
}

if (!pageSource.includes('ReviewLogDrawer')) {
  throw new Error('Disability certification audit logs must reuse shared ReviewLogDrawer, even while API is pending.');
}

if (!pageSource.includes('buildDisabilityCertificationLogDetail') || !displaySource.includes('ReviewLogDrawerDetail')) {
  throw new Error('Disability certification log profile configuration must stay in display adapter boundary.');
}

if (!displaySource.includes('AdminStatusBadge')) {
  throw new Error('Disability certification audit status must reuse shared AdminStatusBadge.');
}

if (pageSource.includes('admin-status-dot ') || pageSource.includes('disabilityCertificationStatusDotClassMap')) {
  throw new Error('Disability certification audit page must not hand-roll status dot markup.');
}

[
  'admin-log-profile-grid',
  'admin-log-list',
  'admin-log-pagination',
  '<ol',
].forEach((forbiddenToken) => {
  if (pageSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification audit page must not hand-roll log drawer markup: ${forbiddenToken}.`);
  }
});

if (pageSource.includes('admin-detail-field-grid') || pageSource.includes('admin-detail-field-value')) {
  throw new Error('Disability certification audit page must not hand-roll review detail layout.');
}

if (pageSource.includes('data-api-pending-copy')) {
  throw new Error('Disability certification audit page must not keep the old pending API explanation row.');
}

if (!pageSource.includes('getSafeDisabilityCertificationAuditErrorMessage(error')) {
  throw new Error('Disability certification audit read failures must use safe Chinese error copy.');
}

[
  'disabilityCertificationAuditApi.approve',
  'disabilityCertificationAuditApi.reject',
  'runReviewAction',
  'reviewingCertificationId',
].forEach((requiredToken) => {
  if (!pageSource.includes(requiredToken)) {
    throw new Error(`Disability certification pending shell must execute review actions through adapter: ${requiredToken}.`);
  }
});

if (!adapterSource.includes('async approve') || !adapterSource.includes('async reject')) {
  throw new Error('Disability certification mock adapter must own review action behavior until API contract lands.');
}

[
  'getDisabilityCertificationReviewActionState(row, reviewingCertificationId)',
  'getDisabilityCertificationReviewActionState(detail, reviewingCertificationId)',
].forEach((requiredToken) => {
  if (!pageSource.includes(requiredToken)) {
    throw new Error(`Disability certification review action availability must come from policy helper: ${requiredToken}.`);
  }
});

[
  "row.status !== 'pending_review'",
  "detail.status !== 'pending_review'",
  "status === 'pending_review'",
].forEach((forbiddenToken) => {
  if (pageSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification page must not hard-code review status machine: ${forbiddenToken}.`);
  }
});

if (!adapterSource.includes('canReviewDisabilityCertificationAudit(detail)')) {
  throw new Error('Disability certification adapter actions must use centralized review policy.');
}

[
  'permissionCode',
  'PermissionCode',
  'canApprove',
  'canReject',
].forEach((forbiddenToken) => {
  if (pageSource.includes(forbiddenToken) || adapterSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification shell must not invent review permissions: ${forbiddenToken}.`);
  }
});

if (pageSource.includes('disability-cert-') || pageSource.includes('王明残疾人证')) {
  throw new Error('Disability certification mock data must stay in adapter/fixture, not in page TSX.');
}

[
  'assets.nuanyi.local',
  'materialFileUrl',
  'identityProofFileUrl',
  '查看证明材料',
  '查看身份材料',
].forEach((forbiddenToken) => {
  if (pageSource.includes(forbiddenToken) || adapterSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification shell must not expose mock material links: ${forbiddenToken}.`);
  }
});

[
  '材料待 API 接入后展示',
  '不提供 mock 文件链接',
].forEach((requiredCopy) => {
  if (!displaySource.includes(requiredCopy)) {
    throw new Error(`Disability certification shell must keep API pending copy: ${requiredCopy}.`);
  }
});

if (DISABILITY_CERTIFICATION_AUDIT_SOURCE !== 'mock_shell') {
  throw new Error('Disability certification audit source must be clearly marked as mock shell until API is ready.');
}

if (DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT.source !== 'mock_shell') {
  throw new Error('Disability certification pending contract must stay tied to mock shell source until real API lands.');
}

[
  'pending_shared_kernel_contract',
  'pending_api_contract',
  'pending_rbac_contract',
  'pending_file_contract',
  'pending_log_contract',
].forEach((requiredToken) => {
  if (!JSON.stringify(DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT).includes(requiredToken)) {
    throw new Error(`Disability certification pending contract is missing token: ${requiredToken}.`);
  }
});

[
  'GET /',
  'POST /',
  'PUT /',
  'PATCH /',
  'DELETE /',
  'disability-certification-audit-tasks',
  'type=disability_certificate',
].forEach((forbiddenToken) => {
  if (adapterSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification adapter must not hard-code pending real API contract: ${forbiddenToken}.`);
  }
});

if (!adapterSource.includes('pendingDisabilityCertificationAuditFixtureDetails')) {
  throw new Error('Disability certification mock fixture must stay centralized in adapter.');
}

if (!adminRouteMeta['/audit/disability-certifications']) {
  throw new Error('Admin route matrix must include disability certification audit route.');
}

if (!adminMenuRouteItems.some((item) => item.path === '/audit/disability-certifications')) {
  throw new Error('Audit menu must expose disability certification audit route.');
}

const tabKeys = disabilityCertificationAuditTabs.map((tab) => tab.key);
if (tabKeys.join(',') !== 'pending,all,approved,rejected') {
  throw new Error('Disability certification audit shell must expose pending/all/approved/rejected tabs.');
}

const tabLabels = disabilityCertificationAuditTabs.map((tab) => tab.label);
(['待审核', '已通过', '已驳回'] as const).forEach((requiredLabel) => {
  if (!tabLabels.includes(requiredLabel)) {
    throw new Error(`Disability certification audit tab label is missing: ${requiredLabel}.`);
  }
});

if (!pageSource.includes('withAdminTabCounts(disabilityCertificationAuditTabs, tabCounts)')) {
  throw new Error('Disability certification tabs must render count for every tab through shared helper.');
}

if (!pageSource.includes('buildDisabilityCertificationAuditTabCounts(allRows)')) {
  throw new Error('Disability certification tab counts must be calculated by adapter policy, not page status literals.');
}

if (pageSource.includes('Form.Item label="审核状态"') || pageSource.includes('name="status"')) {
  throw new Error('Disability certification audit filter must not duplicate status because tabs own status filtering.');
}

[
  'label="残疾类别"',
  'name="disabilityCategory"',
  'disabilityCertificationCategoryFilterOptions',
  'label="残疾等级"',
  'name="disabilityLevel"',
  'disabilityCertificationLevelFilterOptions',
].forEach((requiredToken) => {
  if (!pageSource.includes(requiredToken)) {
    throw new Error(`Disability certification audit filters must keep category/level dropdown: ${requiredToken}`);
  }
});

[
  'disabilityCategory?: string',
  'disabilityLevel?: string',
  'detail.disabilityCategory === query.disabilityCategory',
  'detail.disabilityLevel === query.disabilityLevel',
].forEach((requiredToken) => {
  if (!adapterSource.includes(requiredToken)) {
    throw new Error(`Disability certification adapter must own category/level filtering: ${requiredToken}`);
  }
});

if (pageSource.includes('残疾人认证审核')) {
  throw new Error('Disability certification page copy must use 残疾证审核 instead of 残疾人认证审核.');
}

if (!adminMenuRouteItems.some((item) => item.path === '/audit/disability-certifications' && item.label === '残疾证审核')) {
  throw new Error('Audit menu must label disability certification route as 残疾证审核.');
}

const disabilityRouteMeta = adminRouteMeta['/audit/disability-certifications'];
if (disabilityRouteMeta.title !== '残疾证审核' || !disabilityRouteMeta.breadcrumb.some((item) => item.title === '残疾证审核')) {
  throw new Error('Disability certification route title/breadcrumb must use 残疾证审核.');
}

if (!pageSource.includes('admin-detail-footer')) {
  throw new Error('Disability certification detail drawer must keep fixed centered footer action container.');
}

(['pending_review', 'approved', 'rejected'] as const).forEach((status) => {
  if (!disabilityCertificationStatusLabelMap[status] || !disabilityCertificationStatusMetaMap[status]) {
    throw new Error(`Disability certification status display is missing: ${status}`);
  }
});

const rows = await disabilityCertificationAuditApi.list({ status: 'pending' });
if (!rows.length || !rows.every((row) => row.status === 'pending_review')) {
  throw new Error('Disability certification pending tab must filter pending review fixture rows.');
}

if (!disabilityCertificationCategoryFilterOptions.length || !disabilityCertificationLevelFilterOptions.length) {
  throw new Error('Disability certification category/level filters must expose dropdown options from adapter data.');
}

const physicalRows = await disabilityCertificationAuditApi.list({ status: 'all', disabilityCategory: '肢体残疾' });
if (!physicalRows.length || !physicalRows.every((row) => row.disabilityCategory === '肢体残疾')) {
  throw new Error('Disability certification category dropdown must filter rows through adapter query.');
}

const levelThreeRows = await disabilityCertificationAuditApi.list({ status: 'all', disabilityLevel: '三级' });
if (!levelThreeRows.length || !levelThreeRows.every((row) => row.disabilityLevel === '三级')) {
  throw new Error('Disability certification level dropdown must filter rows through adapter query.');
}

const approvedRows = await disabilityCertificationAuditApi.list({ status: 'approved' });
if (!approvedRows.length || !approvedRows.every((row) => row.status === 'approved')) {
  throw new Error('Disability certification approved tab must filter approved fixture rows.');
}

const rejectedRows = await disabilityCertificationAuditApi.list({ status: 'rejected' });
if (!rejectedRows.length || !rejectedRows.every((row) => row.status === 'rejected')) {
  throw new Error('Disability certification rejected tab must filter rejected fixture rows.');
}

const tabCounts = buildDisabilityCertificationAuditTabCounts([
  ...rows,
  ...approvedRows,
  ...rejectedRows,
]);
if (
  tabCounts.all !== rows.length + approvedRows.length + rejectedRows.length ||
  tabCounts.pending !== rows.length ||
  tabCounts.approved !== approvedRows.length ||
  tabCounts.rejected !== rejectedRows.length
) {
  throw new Error('Disability certification tab count policy must preserve pending/approved/rejected totals.');
}

const firstDetail = await disabilityCertificationAuditApi.detail(rows[0].key);
const serializedDetail = JSON.stringify(firstDetail);
if (serializedDetail.includes('身份证号') || !firstDetail.maskedCertificateNumber.includes('*')) {
  throw new Error('Disability certification shell must only expose masked certificate fields.');
}

const approvedDetail = await disabilityCertificationAuditApi.approve(firstDetail.key);
if (approvedDetail.status !== 'approved') {
  throw new Error('Disability certification pending review row must be approvable through the adapter.');
}

if (canReviewDisabilityCertificationAudit(approvedDetail)) {
  throw new Error('Disability certification approved fixture must not stay reviewable after adapter action.');
}

const rejectedActionState = getDisabilityCertificationReviewActionState(rejectedRows[0], null);
if (!rejectedActionState.disabled || rejectedActionState.loading) {
  throw new Error('Disability certification rejected rows must not expose enabled review actions.');
}

if (!isPendingDisabilityCertificationAuditStatus('pending_review')) {
  throw new Error('Disability certification pending status policy must recognize pending_review.');
}

if (
  getSafeDisabilityCertificationAuditErrorMessage(new Error('raw internal url token')) !==
  '残疾证审核加载失败，请稍后重试'
) {
  throw new Error('Disability certification audit errors must not expose raw error messages.');
}
