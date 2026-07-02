import { readFileSync } from 'node:fs';
import { REVIEW_LOG_DRAWER_COMPONENT } from './review-log-drawer';

const companyLogDrawerSource = readFileSync(
  new URL('../audit/company-audit-log-drawer.tsx', import.meta.url),
  'utf8',
);
const jobLogDrawerSource = readFileSync(
  new URL('../audit/job-audit-log-drawer.tsx', import.meta.url),
  'utf8',
);
const disabilityCertificationAuditPageSource = readFileSync(
  new URL('../audit/disability-certification-audit-page.tsx', import.meta.url),
  'utf8',
);
const sharedReviewLogSource = readFileSync(
  new URL('./review-log-drawer.tsx', import.meta.url),
  'utf8',
);

[
  ['company onboarding audit log drawer', companyLogDrawerSource],
  ['job audit log drawer', jobLogDrawerSource],
  ['disability certification audit page', disabilityCertificationAuditPageSource],
].forEach(([name, source]) => {
  if (!source.includes('ReviewLogDrawer')) {
    throw new Error(`${name} must consume the shared review log drawer component.`);
  }

  if (source.includes('fetch(') || source.includes('/api/v1')) {
    throw new Error(`${name} must not call API endpoints directly.`);
  }

  [
    'admin-log-profile-grid',
    'admin-log-list',
    'admin-log-pagination',
  ].forEach((className) => {
    if (source.includes(className)) {
      throw new Error(`${name} must not hand-roll review log drawer markup: ${className}.`);
    }
  });
});

[
  'Pagination',
  'Spin',
  'Empty',
  'admin-log-profile-grid',
  'admin-log-list',
  'admin-log-pagination',
  '日志加载失败',
].forEach((requiredToken) => {
  if (!sharedReviewLogSource.includes(requiredToken)) {
    throw new Error(`ReviewLogDrawer must keep shared ${requiredToken} support.`);
  }
});

if (!sharedReviewLogSource.includes('data-review-log-component={REVIEW_LOG_DRAWER_COMPONENT}')) {
  throw new Error('ReviewLogDrawer must keep a stable data marker for UI guard and debugging.');
}

if (REVIEW_LOG_DRAWER_COMPONENT !== 'ReviewLogDrawer') {
  throw new Error('ReviewLogDrawer marker must stay stable.');
}
