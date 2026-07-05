import { readFileSync } from 'node:fs';
import {
  ADMIN_AUDIT_SHELL_COMPONENTIZATION_PREP,
  adminAuditShellCandidatePages,
  adminAuditShellComponentizationBoundaries,
} from './audit-shell-componentization-boundary';

const companyAuditPageSource = readFileSync(
  new URL('../audit/audit-page.tsx', import.meta.url),
  'utf8',
);
const companyDetailPageSource = readFileSync(
  new URL('../audit/company-detail-page.tsx', import.meta.url),
  'utf8',
);
const companyDetailDrawerSource = readFileSync(
  new URL('../audit/company-detail-drawer.tsx', import.meta.url),
  'utf8',
);
const companyAuditLogDrawerSource = readFileSync(
  new URL('../audit/company-audit-log-drawer.tsx', import.meta.url),
  'utf8',
);
const companyAuditTableSource = readFileSync(
  new URL('../audit/company-audit-table.tsx', import.meta.url),
  'utf8',
);
const jobAuditPageSource = readFileSync(
  new URL('../audit/job-audit-page.tsx', import.meta.url),
  'utf8',
);
const jobAuditTableSource = readFileSync(
  new URL('../audit/job-audit-table.tsx', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditPageSource = readFileSync(
  new URL('../audit/disability-certification-audit-page.tsx', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditAdapterSource = readFileSync(
  new URL('../audit/disability-certification-audit-api.ts', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditClientSource = readFileSync(
  new URL('../audit/disability-certification-audit-client.ts', import.meta.url),
  'utf8',
);
const adminApiClientSource = readFileSync(
  new URL('./admin-api-client.ts', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditMapperSource = readFileSync(
  new URL('../audit/disability-certification-audit-mapper.ts', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditFixtureSource = readFileSync(
  new URL('../audit/disability-certification-audit-fixture.ts', import.meta.url),
  'utf8',
);
const auditReviewFooterSource = readFileSync(
  new URL('./audit-review-footer.tsx', import.meta.url),
  'utf8',
);
const adminSafeMaterialPreviewSource = readFileSync(
  new URL('./admin-safe-material-preview.tsx', import.meta.url),
  'utf8',
);
const adminMaterialOpenRouteSource = readFileSync(
  new URL('../../../app/api/admin/materials/[materialId]/open/route.ts', import.meta.url),
  'utf8',
);

if (ADMIN_AUDIT_SHELL_COMPONENTIZATION_PREP !== 'AdminAuditShellComponentizationPrep') {
  throw new Error('Audit shell componentization prep marker must stay stable.');
}

[
  'title_fields',
  'audit_type',
  'materials',
  'logs',
  'actions',
  'status_display',
  'error_empty_states',
].forEach((key) => {
  if (!adminAuditShellComponentizationBoundaries.some((boundary) => boundary.key === key)) {
    throw new Error(`Audit shell componentization boundary is missing: ${key}`);
  }
});

[
  'ReviewDetailSections',
  'ReviewLogDrawer',
  'AdminStatusBadge',
  'AuditReviewFooter',
  'AdminSafeMaterialPreview',
].forEach((sharedEntry) => {
  if (!adminAuditShellComponentizationBoundaries.some((boundary) => boundary.sharedEntry === sharedEntry)) {
    throw new Error(`Audit shell componentization must document shared entry: ${sharedEntry}`);
  }
});

[
  '/audit/company-onboarding',
  '/audit/job-postings',
  '/audit/disability-certifications',
].forEach((route) => {
  if (!adminAuditShellCandidatePages.some((page) => page.route === route)) {
    throw new Error(`Audit shell componentization candidate page is missing: ${route}`);
  }
});

if (!companyAuditPageSource.includes('AdminStatusTabs')) {
  throw new Error('Company onboarding audit page must keep shared tab shell before audit shell extraction.');
}

if (!companyAuditTableSource.includes('AdminStatusBadge')) {
  throw new Error('Company onboarding audit table must keep shared status badge before audit shell extraction.');
}

if (!companyAuditLogDrawerSource.includes('ReviewLogDrawer')) {
  throw new Error('Company onboarding audit logs must keep shared ReviewLogDrawer before audit shell extraction.');
}

[
  ['company onboarding detail drawer', companyDetailDrawerSource],
  ['job audit detail drawer', jobAuditPageSource],
  ['disability certification detail drawer', disabilityCertificationAuditPageSource],
].forEach(([label, source]) => {
  if (!source.includes('AuditReviewFooter')) {
    throw new Error(`${label} must use AuditReviewFooter for drawer action layout.`);
  }

  if (source.includes('<Space className="admin-detail-footer"')) {
    throw new Error(`${label} must not inline drawer footer action layout.`);
  }
});

[
  'className="admin-detail-footer"',
  '<Popconfirm',
  'confirm?:',
  'loading={action.loading}',
  'disabled={action.disabled}',
  'danger={action.danger}',
].forEach((requiredToken) => {
  if (!auditReviewFooterSource.includes(requiredToken)) {
    throw new Error(`AuditReviewFooter must keep shared review action rendering: ${requiredToken}`);
  }
});

if (auditReviewFooterSource.includes('icon=')) {
  throw new Error('AuditReviewFooter must not render icon buttons.');
}

if (!jobAuditPageSource.includes('Modal.useModal()') || !jobAuditPageSource.includes('openApproveConfirm') || !jobAuditPageSource.includes('centered: true')) {
  throw new Error('Job audit approve action must use centered Modal confirmation.');
}

if (jobAuditTableSource.includes('<Popconfirm') || jobAuditTableSource.includes('confirm={{') || jobAuditPageSource.includes('confirm: {')) {
  throw new Error('Job audit approve action must not use anchored Popconfirm after left-bottom drift regression.');
}

[
  ['company audit page', companyAuditPageSource],
  ['company detail page', companyDetailPageSource],
].forEach(([label, source]) => {
  if (!source.includes('Modal.useModal()') || !source.includes('openApproveConfirm') || !source.includes('centered: true')) {
    throw new Error(`${label} approve action must use centered Modal confirmation.`);
  }
});

if (
  companyAuditTableSource.includes('<Popconfirm') ||
  companyAuditTableSource.includes('confirm={{') ||
  companyAuditPageSource.includes('confirm: {') ||
  companyDetailPageSource.includes('<Popconfirm') ||
  companyDetailPageSource.includes('confirm: {')
) {
  throw new Error('Company onboarding approve action must not use anchored Popconfirm after left-bottom drift regression.');
}

[
  'ReviewDetailSections',
  'AdminSafeMaterialPreview',
  'ReviewLogDrawer',
  'AdminStatusBadge',
  'disabilityCertificationAuditApi',
].forEach((requiredToken) => {
  if (!disabilityCertificationAuditPageSource.includes(requiredToken)) {
    throw new Error(`Disability certification audit shell must keep shared/API token: ${requiredToken}`);
  }
});

[
  '/api/v1',
  'permissionCode',
  'PermissionCode',
  'materialFileUrl',
  'identityProofFileUrl',
  'objectKey',
  'bucket',
  'signedUrl',
  'secret',
  'internalPath',
].forEach((forbiddenToken) => {
  if (disabilityCertificationAuditPageSource.includes(forbiddenToken)) {
    throw new Error(`Disability certification audit shell must keep page/API boundary and safe material display: ${forbiddenToken}`);
  }
});

[
  ['client', disabilityCertificationAuditClientSource, 'requestAdminJson'],
  ['shared-client', adminApiClientSource, 'requestAdminJson'],
  ['mapper', disabilityCertificationAuditMapperSource, 'mapDetailForDisplay'],
  ['fixture', disabilityCertificationAuditFixtureSource, 'devFallbackDisabilityCertificationAuditReadApi'],
  ['facade', disabilityCertificationAuditAdapterSource, 'withExplicitDevFallback'],
].forEach(([boundary, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`Disability certification audit adapter split boundary is missing ${requiredToken} in ${boundary}.`);
  }
});

[
  'export function AdminSafeMaterialPreview',
  'data-safe-material-preview="metadata-only"',
  'ADMIN_SAFE_MATERIAL_PREVIEW_ACCESS_COPY',
  'buildAdminMaterialAccessHref',
  '/api/admin/materials/${encodeURIComponent(materialId)}/open',
  '安全预览待接入',
  '安全入口已接入',
].forEach((requiredToken) => {
  if (!adminSafeMaterialPreviewSource.includes(requiredToken)) {
    throw new Error(`AdminSafeMaterialPreview must keep metadata-only controlled access shell: ${requiredToken}`);
  }
});

[
  'export async function GET',
  'NextResponse.redirect(redirectLocation',
  'redirect: \'manual\'',
  '[ADMIN_SESSION_ACCOUNT_HEADER]: getAdminSessionAccountId()',
  '/api/v1/materials/${encodeURIComponent(normalizedMaterialId)}/admin',
].forEach((requiredToken) => {
  if (!adminMaterialOpenRouteSource.includes(requiredToken)) {
    throw new Error(`Admin material open route must keep controlled proxy boundary: ${requiredToken}`);
  }
});

if (adminSafeMaterialPreviewSource.includes('fetch(') || adminSafeMaterialPreviewSource.includes('window.open(')) {
  throw new Error('AdminSafeMaterialPreview must not fetch redirected material URLs in the browser.');
}

[
  'disabilityCertificationAuditApi.approve',
  'disabilityCertificationAuditApi.reject',
  'runReviewAction',
].forEach((requiredToken) => {
  if (!disabilityCertificationAuditPageSource.includes(requiredToken)) {
    throw new Error(`Disability certification audit shell must keep real adapter review action: ${requiredToken}`);
  }
});

[
  'real_api_adapter_with_dev_read_fallback',
  'real_review_api_actions_no_mock_success',
  '材料元数据安全展示',
  '真实 API 错误中文降级',
].forEach((requiredToken) => {
  if (!JSON.stringify(adminAuditShellCandidatePages).includes(requiredToken)) {
    throw new Error(`Disability certification audit componentization boundary must reflect real API readiness: ${requiredToken}`);
  }
});
