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
const companyAuditLogDrawerSource = readFileSync(
  new URL('../audit/company-audit-log-drawer.tsx', import.meta.url),
  'utf8',
);
const companyAuditTableSource = readFileSync(
  new URL('../audit/company-audit-table.tsx', import.meta.url),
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
].forEach((sharedEntry) => {
  if (!adminAuditShellComponentizationBoundaries.some((boundary) => boundary.sharedEntry === sharedEntry)) {
    throw new Error(`Audit shell componentization must document shared entry: ${sharedEntry}`);
  }
});

[
  '/audit/company-onboarding',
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
  'ReviewDetailSections',
  'ReviewDetailText',
  'ReviewLogDrawer',
  'AdminStatusBadge',
  'DISABILITY_CERTIFICATION_AUDIT_PENDING_CONTRACT',
].forEach((requiredToken) => {
  if (!disabilityCertificationAuditPageSource.includes(requiredToken)) {
    throw new Error(`Disability certification audit shell must keep shared/pending token: ${requiredToken}`);
  }
});

[
  '/api/v1',
  'permissionCode',
  'PermissionCode',
  'materialFileUrl',
  'identityProofFileUrl',
].forEach((forbiddenToken) => {
  if (
    disabilityCertificationAuditPageSource.includes(forbiddenToken) ||
    disabilityCertificationAuditAdapterSource.includes(forbiddenToken)
  ) {
    throw new Error(`Disability certification audit shell must not regress pending contract boundary: ${forbiddenToken}`);
  }
});

[
  'disabilityCertificationAuditApi.approve',
  'disabilityCertificationAuditApi.reject',
  'runReviewAction',
].forEach((requiredToken) => {
  if (!disabilityCertificationAuditPageSource.includes(requiredToken)) {
    throw new Error(`Disability certification audit shell must keep mock adapter review action: ${requiredToken}`);
  }
});

[
  'mock_shell',
  'pending_shared_kernel_contract',
  'pending_api_contract',
  'pending_rbac_contract',
  'pending_file_contract',
  'pending_log_contract',
].forEach((requiredToken) => {
  if (!disabilityCertificationAuditAdapterSource.includes(requiredToken)) {
    throw new Error(`Disability certification audit adapter must keep pending contract token: ${requiredToken}`);
  }
});
