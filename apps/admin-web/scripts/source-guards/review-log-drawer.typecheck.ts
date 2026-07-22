import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const companyLogDrawerSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/audit/company-audit-log-drawer.tsx'),
  'utf8',
);
const jobLogDrawerSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/audit/job-audit-log-drawer.tsx'),
  'utf8',
);
const disabilityCertificationAuditPageSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/audit/disability-certification-audit-page.tsx'),
  'utf8',
);
const sharedReviewLogSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/shared/review-log-drawer.tsx'),
  'utf8',
);

for (const [name, source, errorProp] of [
  ['company onboarding audit log drawer', companyLogDrawerSource, 'errorMessage={errorMessage}'],
  ['job audit log drawer', jobLogDrawerSource, 'errorMessage={errorMessage}'],
  ['disability certification audit page', disabilityCertificationAuditPageSource, 'errorMessage={logErrorMessage}'],
] as const) {
  if (!source.includes(errorProp)) {
    throw new Error(`${name} must pass its structured log error to ReviewLogDrawer.`);
  }
}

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
  'renderReviewLogErrorDescription(errorDescription, errorMessage)',
  "data-review-log-component={REVIEW_LOG_DRAWER_COMPONENT}",
  "export const REVIEW_LOG_DRAWER_COMPONENT = 'ReviewLogDrawer' as const;",
].forEach((requiredToken) => {
  if (!sharedReviewLogSource.includes(requiredToken)) {
    throw new Error(`ReviewLogDrawer must keep shared ${requiredToken} support.`);
  }
});
