import { readFileSync } from 'node:fs';
import { REVIEW_DETAIL_DISPLAY_COMPONENT } from './review-detail-display';

const companyDetailPageSource = readFileSync(
  new URL('../audit/company-detail-page.tsx', import.meta.url),
  'utf8',
);
const jobAuditPageSource = readFileSync(
  new URL('../audit/job-audit-page.tsx', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditPageSource = readFileSync(
  new URL('../audit/disability-certification-audit-page.tsx', import.meta.url),
  'utf8',
);
const sharedReviewDetailSource = readFileSync(
  new URL('./review-detail-display.tsx', import.meta.url),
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

if (!sharedReviewDetailSource.includes('data-review-detail-component={REVIEW_DETAIL_DISPLAY_COMPONENT}')) {
  throw new Error('ReviewDetailSections must keep a stable data marker for UI guard and debugging.');
}

if (REVIEW_DETAIL_DISPLAY_COMPONENT !== 'ReviewDetailSections') {
  throw new Error('ReviewDetailSections marker must stay stable.');
}

if (!sharedReviewDetailSource.includes('admin-detail-text-prewrap')) {
  throw new Error('Review detail display must provide shared long-text pre-wrap rendering.');
}
