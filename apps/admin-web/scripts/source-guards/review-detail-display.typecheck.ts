import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const companyDetailPageSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/audit/company-detail-page.tsx'),
  'utf8',
);
const jobAuditPageSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/audit/job-audit-page.tsx'),
  'utf8',
);
const disabilityCertificationAuditPageSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/audit/disability-certification-audit-page.tsx'),
  'utf8',
);
const sharedReviewDetailSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/shared/review-detail-display.tsx'),
  'utf8',
);

[
  ['company onboarding detail page', companyDetailPageSource],
  ['job audit detail drawer', jobAuditPageSource],
  ['disability certification audit page', disabilityCertificationAuditPageSource],
].forEach(([name, source]) => {
  if (!source.includes('ReviewDetailSections')) {
    throw new Error(`${name} must consume the shared review detail display component.`);
  }

  if (source.includes('admin-detail-field-grid') || source.includes('admin-detail-field-value')) {
    throw new Error(`${name} must not hand-roll review detail field grid markup.`);
  }
});

[
  "data-review-detail-component={REVIEW_DETAIL_DISPLAY_COMPONENT}",
  "export const REVIEW_DETAIL_DISPLAY_COMPONENT = 'ReviewDetailSections' as const;",
  'admin-detail-text-prewrap',
].forEach((requiredToken) => {
  if (!sharedReviewDetailSource.includes(requiredToken)) {
    throw new Error(`ReviewDetailSections must keep shared ${requiredToken} support.`);
  }
});
