import { readFileSync } from 'node:fs';
import { ADMIN_STATUS_BADGE_COMPONENT } from './admin-status-badge';

const companyAuditTableSource = readFileSync(
  new URL('../audit/company-audit-table.tsx', import.meta.url),
  'utf8',
);
const companyDetailPageSource = readFileSync(
  new URL('../audit/company-detail-page.tsx', import.meta.url),
  'utf8',
);
const jobAuditTableSource = readFileSync(
  new URL('../audit/job-audit-table.tsx', import.meta.url),
  'utf8',
);
const jobAuditPageSource = readFileSync(
  new URL('../audit/job-audit-page.tsx', import.meta.url),
  'utf8',
);
const leadsPageSource = readFileSync(
  new URL('../leads/leads-page.tsx', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditPageSource = readFileSync(
  new URL('../audit/disability-certification-audit-page.tsx', import.meta.url),
  'utf8',
);
const sharedStatusBadgeSource = readFileSync(
  new URL('./admin-status-badge.tsx', import.meta.url),
  'utf8',
);

[
  ['company onboarding audit table', companyAuditTableSource],
  ['company onboarding detail page', companyDetailPageSource],
  ['job audit table', jobAuditTableSource],
  ['job audit detail drawer', jobAuditPageSource],
  ['lead pool page', leadsPageSource],
  ['disability certification audit page', disabilityCertificationAuditPageSource],
].forEach(([name, source]) => {
  if (!source.includes('AdminStatusBadge')) {
    throw new Error(`${name} must consume AdminStatusBadge for business status display.`);
  }
});

[
  ['company onboarding audit table', companyAuditTableSource],
  ['company onboarding detail page', companyDetailPageSource],
  ['job audit table', jobAuditTableSource],
  ['lead pool page', leadsPageSource],
  ['disability certification audit page', disabilityCertificationAuditPageSource],
].forEach(([name, source]) => {
  if (source.includes('admin-status-dot ')) {
    throw new Error(`${name} must not hand-roll status dot markup after AdminStatusBadge adoption.`);
  }

  if (source.includes('color={') || source.includes('color="')) {
    throw new Error(`${name} must not add local status color props after AdminStatusBadge adoption.`);
  }
});

if (!sharedStatusBadgeSource.includes('data-admin-status-badge={ADMIN_STATUS_BADGE_COMPONENT}')) {
  throw new Error('AdminStatusBadge must keep a stable data marker for UI guard and debugging.');
}

if (!sharedStatusBadgeSource.includes("variant?: 'dot' | 'tag'")) {
  throw new Error('AdminStatusBadge must keep dot/tag variants for list and detail display.');
}

if (ADMIN_STATUS_BADGE_COMPONENT !== 'AdminStatusBadge') {
  throw new Error('AdminStatusBadge marker must stay stable.');
}

if (leadsPageSource.includes('no_show') || leadsPageSource.includes('爽约')) {
  throw new Error('Lead pool page must not expose no_show/爽约 status copy in MVP.');
}
