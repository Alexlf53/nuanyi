import { AuditStatus, AuditType } from '@nuanyi/shared-kernel';
import { readFileSync } from 'node:fs';
import {
  buildDisabilityCertificationAuditTabCounts,
  canReviewDisabilityCertificationAudit,
  DISABILITY_CERTIFICATION_AUDIT_DEV_FALLBACK,
  DISABILITY_CERTIFICATION_AUDIT_REAL_API_CONTRACT,
  DISABILITY_CERTIFICATION_AUDIT_SOURCE,
  disabilityCertificationAuditApi,
  disabilityCertificationAuditApiEndpoints,
  disabilityCertificationAuditTabs,
  getDisabilityCertificationReviewActionState,
  getSafeDisabilityCertificationAuditErrorMessage,
  isPendingDisabilityCertificationAuditStatus,
  disabilityCertificationStatusLabelMap,
  disabilityCertificationStatusMetaMap,
  mapListItemForDisplay,
  mapDetailForDisplay,
  mapLogDetailForDisplay,
  mapStatusCountsForTabs,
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
const adapterTypesSource = readFileSync(
  new URL('./disability-certification-audit-types.ts', import.meta.url),
  'utf8',
);
const adapterClientSource = readFileSync(
  new URL('./disability-certification-audit-client.ts', import.meta.url),
  'utf8',
);
const adminApiClientSource = readFileSync(
  new URL('../shared/admin-api-client.ts', import.meta.url),
  'utf8',
);
const adapterMapperSource = readFileSync(
  new URL('./disability-certification-audit-mapper.ts', import.meta.url),
  'utf8',
);
const adapterPolicySource = readFileSync(
  new URL('./disability-certification-audit-policy.ts', import.meta.url),
  'utf8',
);
const adapterFixtureSource = readFileSync(
  new URL('./disability-certification-audit-fixture.ts', import.meta.url),
  'utf8',
);
const displaySource = readFileSync(
  new URL('./disability-certification-audit-display.tsx', import.meta.url),
  'utf8',
);
const safeMaterialPreviewSource = readFileSync(
  new URL('../shared/admin-safe-material-preview.tsx', import.meta.url),
  'utf8',
);
const safeMaterialOpenRouteSource = readFileSync(
  new URL('../../../app/api/admin/materials/[materialId]/open/route.ts', import.meta.url),
  'utf8',
);

if (pageSource.includes('fetch(') || pageSource.includes('/api/v1')) {
  throw new Error('Disability certification audit page must not fetch directly; API boundary belongs in adapter.');
}

[
  ['types', adapterTypesSource, "from '@nuanyi/shared-kernel'"],
  ['client', adapterClientSource, 'requestAdminJson'],
  ['shared-client', adminApiClientSource, 'requestAdminJson'],
  ['shared-client', adminApiClientSource, 'buildAdminApiUrl'],
  ['shared-client', adminApiClientSource, 'isAdminApiResponseEnvelope'],
  ['mapper', adapterMapperSource, 'mapListItemForDisplay'],
  ['mapper', adapterMapperSource, 'mapDetailForDisplay'],
  ['mapper', adapterMapperSource, 'mapLogDetailForDisplay'],
  ['policy', adapterPolicySource, 'mapStatusCountsForTabs'],
  ['fixture', adapterFixtureSource, 'devFallbackDisabilityCertificationAuditReadApi'],
  ['facade', adapterSource, 'withExplicitDevFallback'],
].forEach(([boundary, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`Disability certification split adapter boundary is missing ${requiredToken} in ${boundary}.`);
  }
});

[
  'interface DisabilityCertificationAuditListItemDto',
  'interface DisabilityCertificationAuditDetailDto',
  'interface DisabilityCertificationAuditLogsDto',
  'interface DisabilityCertificationAuditStatusHistoryDto',
  'interface DisabilityCertificationAuditListResponseDto',
  'interface DisabilityCertificationAuditActionResultDto',
].forEach((forbiddenToken) => {
  if (adapterSource.includes(forbiddenToken) || adapterTypesSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification adapter must import shared-kernel DTOs instead of mirroring: ${forbiddenToken}.`);
  }
});

[
  'requestJson',
  'fetch(',
  'buildReviewRequestInit',
].forEach((forbiddenToken) => {
  if (adapterFixtureSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification fixture must remain read-only mock data, not API/client code: ${forbiddenToken}.`);
  }
});

[
  'function getApiBaseUrl',
  'function buildApiUrl',
  'async function readErrorMessage',
  'function isApiResponseEnvelope',
  'fetch(',
].forEach((forbiddenToken) => {
  if (adapterClientSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification client must use shared admin API client instead of copying: ${forbiddenToken}.`);
  }
});

[
  'GET /api/v1/admin/disability-certification-audit-tasks',
  'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId',
  'POST /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/reviews',
  'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/logs',
  'GET /api/v1/admin/disability-certification-audit-tasks/:auditTaskId/status-history',
].forEach((endpoint) => {
  if (!JSON.stringify(disabilityCertificationAuditApiEndpoints).includes(endpoint)) {
    throw new Error(`Disability certification real API endpoint drifted: ${endpoint}.`);
  }
});

if (DISABILITY_CERTIFICATION_AUDIT_SOURCE !== 'api') {
  throw new Error('Disability certification audit source must prefer real API after contract lands.');
}

if (DISABILITY_CERTIFICATION_AUDIT_REAL_API_CONTRACT.fallback !== DISABILITY_CERTIFICATION_AUDIT_DEV_FALLBACK) {
  throw new Error('Disability certification API fallback must stay explicitly named as dev-only fallback.');
}

if (!adapterSource.includes("process.env.NODE_ENV !== 'production'")) {
  throw new Error('Disability certification dev fallback must be disabled in production.');
}

if (!pageSource.includes('ReviewDetailSections') || !displaySource.includes('AdminSafeMaterialPreview')) {
  throw new Error('Disability certification detail must reuse shared review detail display components.');
}

if (!pageSource.includes('buildDisabilityCertificationDetailSections') || !displaySource.includes('ReviewDetailSection')) {
  throw new Error('Disability certification detail section configuration must stay in display adapter boundary.');
}

if (!pageSource.includes('ReviewLogDrawer')) {
  throw new Error('Disability certification audit logs must reuse shared ReviewLogDrawer.');
}

if (!pageSource.includes('disabilityCertificationAuditApi.logDetail')) {
  throw new Error('Disability certification page must read logs/status history through adapter.');
}

if (pageSource.includes('buildDisabilityCertificationLogDetail')) {
  throw new Error('Disability certification page must not derive logs from detail after real logs endpoint lands.');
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
    throw new Error(`Disability certification review actions must execute through adapter: ${requiredToken}.`);
  }
});

[
  'async approve(certificationId) {',
  'async reject(certificationId) {',
].forEach((actionSignature) => {
  const actionStart = adapterSource.indexOf(actionSignature);
  const actionEnd = actionStart >= 0 ? adapterSource.indexOf('\n  },', actionStart) : -1;
  const actionSource = actionStart >= 0 && actionEnd >= 0 ? adapterSource.slice(actionStart, actionEnd) : '';

  if (!actionSource.includes('disabilityCertificationAuditClient.review(certificationId')) {
    throw new Error(`Disability certification write action must call the real API client: ${actionSignature}`);
  }

  if (actionSource.includes('withExplicitDevFallback') || actionSource.includes('devFallbackDisabilityCertificationAuditReadApi')) {
    throw new Error(`Disability certification write action must not fallback to mock success: ${actionSignature}`);
  }
});

if (!adapterClientSource.includes('requestJson<DisabilityCertificationAuditActionResultDto>')) {
  throw new Error('Disability certification review client must call the real review API.');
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
  '查看证明材料',
  '查看身份材料',
].forEach((forbiddenToken) => {
  if (pageSource.includes(forbiddenToken) || adapterSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification shell must not expose mock material links: ${forbiddenToken}.`);
  }
});

const disabilityCertificationUiCopySources = [
  ['mapper', adapterMapperSource],
  ['display', displaySource],
  ['fixture', adapterFixtureSource],
  ['safe-material-preview', safeMaterialPreviewSource],
] as const;
const extractStringLiterals = (source: string) =>
  Array.from(source.matchAll(/(['"`])((?:\\.|(?!\1)[\s\S])*?)\1/g)).map((match) => match[2]);

[
  'API',
  'DTO',
  'mock',
  'fallback',
  'env',
  'objectKey',
  'signedUrl',
  'URL',
  '接口',
].forEach((forbiddenToken) => {
  disabilityCertificationUiCopySources.forEach(([label, source]) => {
    extractStringLiterals(source).forEach((copy) => {
      if (copy.includes(forbiddenToken)) {
        throw new Error(`Disability certification ${label} UI copy must not expose engineering wording: ${forbiddenToken}.`);
      }
    });
  });
});

[
  '材料信息待同步',
  '身份材料待同步',
  '材料摘要已同步，安全预览待接入',
].forEach((requiredCopy) => {
  if (![adapterMapperSource, adapterFixtureSource, displaySource, safeMaterialPreviewSource].some((source) => source.includes(requiredCopy))) {
    throw new Error(`Disability certification UI copy must keep product wording: ${requiredCopy}`);
  }
});

[
  'AdminSafeMaterialPreview',
  'materialId',
  'materialFileSizeText',
  'identityProofFileSizeText',
  'materialUploadedAt',
  'identityProofUploadedAt',
].forEach((requiredToken) => {
  if (!displaySource.includes(requiredToken) && !adapterMapperSource.includes(requiredToken)) {
    throw new Error(`Disability certification material display must use safe metadata preview: ${requiredToken}`);
  }
});

[
  'export function AdminSafeMaterialPreview',
  'data-safe-material-preview="metadata-only"',
  'buildAdminMaterialAccessHref',
  '/api/admin/materials/${encodeURIComponent(materialId)}/open',
  '安全预览待接入',
  '安全入口已接入',
  '类型、大小、上传时间待同步',
].forEach((requiredToken) => {
  if (!safeMaterialPreviewSource.includes(requiredToken)) {
    throw new Error(`Safe material preview component must keep controlled material access contract: ${requiredToken}`);
  }
});

[
  'export async function GET',
  'NextResponse.redirect(redirectLocation',
  'redirect: \'manual\'',
  '[ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId()',
  '/api/v1/materials/${encodeURIComponent(normalizedMaterialId)}/admin',
  '材料暂时无法打开，请稍后重试',
].forEach((requiredToken) => {
  if (!safeMaterialOpenRouteSource.includes(requiredToken)) {
    throw new Error(`Admin material open route must proxy controlled material access safely: ${requiredToken}`);
  }
});

if (safeMaterialPreviewSource.includes('fetch(') || safeMaterialPreviewSource.includes('window.open(')) {
  throw new Error('Safe material preview must navigate through same-origin open route, not browser fetch controlled material route.');
}

[
  'fileUrl',
  'objectKey',
  'bucket',
  'signedUrl',
  'secret',
  'internalPath',
].forEach((forbiddenToken) => {
  if (pageSource.includes(forbiddenToken) || displaySource.includes(forbiddenToken) || safeMaterialPreviewSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification material UI must not expose private material fields: ${forbiddenToken}`);
  }
});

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

if (
  !pageSource.includes('<AdminCountedTabs') ||
  !pageSource.includes('items={disabilityCertificationAuditTabs}') ||
  !pageSource.includes('counts={tabCounts}')
) {
  throw new Error('Disability certification tabs must render count through shared AdminCountedTabs shell.');
}

if (!pageSource.includes('setTabCounts(result.tabCounts)')) {
  throw new Error('Disability certification tab counts must come from adapter API statusCounts result.');
}

if (pageSource.includes('buildDisabilityCertificationAuditTabCounts(allRows)')) {
  throw new Error('Disability certification page must not fetch all rows just to calculate tab counts.');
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
  "params.set('disabilityType', query.disabilityCategory)",
  "params.set('disabilityLevel', query.disabilityLevel)",
].forEach((requiredToken) => {
  if (!adapterSource.includes(requiredToken) && !adapterTypesSource.includes(requiredToken)) {
    throw new Error(`Disability certification adapter must send category/level query to API: ${requiredToken}`);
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

const apiListItem = {
  auditTaskId: 'audit-disability-api-1',
  auditType: AuditType.DisabilityCertificate as AuditType.DisabilityCertificate,
  applicationId: 'application-1',
  userId: 'user-1',
  applicant: {
    userId: 'user-1',
    name: '林小暖',
    mobileMasked: '138****5678',
    realName: '林小暖',
  },
  disabilityType: '肢体残疾',
  disabilityLevel: '三级',
  certificateNumberMasked: '3301********1234',
  status: AuditStatus.PlatformPending as AuditStatus.PlatformPending,
  submittedAt: '2026-07-03T10:00:00.000Z',
  latestUpdatedAt: '2026-07-03T10:00:00.000Z',
  riskResult: null,
  materialCount: 1,
};
const apiDetail = {
  ...apiListItem,
  certificateValidFrom: '2026-01-01',
  certificateValidTo: '2031-01-01',
  materials: [
    {
      materialId: 'material-1',
      fileName: 'disability-certificate.png',
      fileUrl: 'https://assets.example.com/disability-certificate.png',
      mimeType: 'image/png',
      fileSize: 1024,
      uploadedAt: '2026-07-03T09:59:00.000Z',
    },
  ],
  statusHistory: [
    {
      historyId: 'history-1',
      fromStatus: null,
      toStatus: AuditStatus.PlatformPending as AuditStatus.PlatformPending,
      operatorId: 'user-1',
      remark: '用户提交残疾证审核',
      createdAt: '2026-07-03T10:00:00.000Z',
    },
  ],
};

const mappedRow = mapListItemForDisplay(apiListItem);
if (mappedRow.key !== apiListItem.auditTaskId || mappedRow.status !== 'pending_review') {
  throw new Error('Disability certification list mapper must map API auditTaskId/status into page view model.');
}

const mappedDetail = mapDetailForDisplay(apiDetail);
if (
  mappedDetail.materialFileName !== 'disability-certificate.png' ||
  mappedDetail.materialId !== 'material-1' ||
  mappedDetail.materialAccessStatus !== 'available'
) {
  throw new Error('Disability certification detail mapper must expose material metadata and controlled material id.');
}

const serializedMappedDetail = JSON.stringify(mappedDetail);
[
  'https://assets.example.com',
  'fileUrl',
  'objectKey',
  'signedUrl',
  'secret',
].forEach((forbiddenToken) => {
  if (serializedMappedDetail.includes(forbiddenToken)) {
    throw new Error(`Disability certification detail mapper must not expose material access data: ${forbiddenToken}`);
  }
});

const mappedLogs = mapLogDetailForDisplay(
  apiDetail.auditTaskId,
  {
    auditTaskId: apiDetail.auditTaskId,
    applicant: apiDetail.applicant,
    logs: [
      {
        logId: 'log-1',
        operation: '用户提交残疾证审核',
        operatorId: 'user-1',
        remark: null,
        createdAt: '2026-07-03T10:00:00.000Z',
      },
    ],
    pagination: { page: 1, pageSize: 10, totalItems: 1, totalPages: 1 },
  },
  { page: 1, pageSize: 10 },
  [...apiDetail.statusHistory],
);
if (mappedLogs.logs.length < 2 || mappedLogs.profileFields[0].value !== '林小暖') {
  throw new Error('Disability certification log mapper must combine logs and status history for drawer display.');
}

const mappedStatusCounts = mapStatusCountsForTabs({
  total: 9,
  [AuditStatus.PlatformPending]: 4,
  [AuditStatus.Approved]: 3,
  [AuditStatus.Rejected]: 2,
});
if (
  mappedStatusCounts.all !== 9 ||
  mappedStatusCounts.pending !== 4 ||
  mappedStatusCounts.approved !== 3 ||
  mappedStatusCounts.rejected !== 2
) {
  throw new Error('Disability certification tab counts must map API statusCounts into tab counts.');
}

const pendingResult = await disabilityCertificationAuditApi.list({ status: 'pending' });
const rows = pendingResult.rows;
if (!rows.length || !rows.every((row) => row.status === 'pending_review')) {
  throw new Error('Disability certification pending tab must return pending review rows through API or dev fallback.');
}

if (typeof pendingResult.tabCounts.pending !== 'number' || typeof pendingResult.tabCounts.all !== 'number') {
  throw new Error('Disability certification list result must expose numeric tab counts.');
}

const firstDetail = await disabilityCertificationAuditApi.detail(rows[0].key);
const serializedDetail = JSON.stringify(firstDetail);
if (serializedDetail.includes('身份证号') || !firstDetail.maskedCertificateNumber.includes('*')) {
  throw new Error('Disability certification shell must only expose masked certificate fields.');
}

const approvedPolicyDetail = { ...firstDetail, status: 'approved' as const };
if (canReviewDisabilityCertificationAudit(approvedPolicyDetail)) {
  throw new Error('Disability certification approved task must not stay reviewable after real API action refresh.');
}

const rejectedRows = (await disabilityCertificationAuditApi.list({ status: 'rejected' })).rows;
const rejectedActionState = getDisabilityCertificationReviewActionState(rejectedRows[0], null);
if (!rejectedActionState.disabled || rejectedActionState.loading) {
  throw new Error('Disability certification rejected rows must not expose enabled review actions.');
}

if (!isPendingDisabilityCertificationAuditStatus('pending_review')) {
  throw new Error('Disability certification pending status policy must recognize pending_review.');
}

const physicalRows = (await disabilityCertificationAuditApi.list({ status: 'all', disabilityCategory: '肢体残疾' })).rows;
if (!physicalRows.length || !physicalRows.every((row) => row.disabilityCategory === '肢体残疾')) {
  throw new Error('Disability certification category dropdown must filter rows through adapter query.');
}

const levelThreeRows = (await disabilityCertificationAuditApi.list({ status: 'all', disabilityLevel: '三级' })).rows;
if (!levelThreeRows.length || !levelThreeRows.every((row) => row.disabilityLevel === '三级')) {
  throw new Error('Disability certification level dropdown must filter rows through adapter query.');
}

const approvedRows = (await disabilityCertificationAuditApi.list({ status: 'approved' })).rows;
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

if (
  getSafeDisabilityCertificationAuditErrorMessage(new Error('raw internal url token')) !==
  '残疾证审核加载失败，请稍后重试'
) {
  throw new Error('Disability certification audit errors must not expose raw error messages.');
}
