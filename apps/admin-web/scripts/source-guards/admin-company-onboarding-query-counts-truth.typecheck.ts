import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  api: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/company-onboarding-api.ts'), 'utf8'),
  hook: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/use-company-onboarding-audit.ts'), 'utf8'),
  page: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/audit-page.tsx'), 'utf8'),
} as const;

[
  "params.set('auditType', 'company_onboarding')",
  "params.set('keyword', query.keyword.trim())",
  "params.set('dateFrom', query.dateFrom)",
  "params.set('dateTo', query.dateTo)",
  "params.set('status', query.status)",
  "statusCounts: page.statusCounts",
  'AdminCompanyOnboardingAuditListQueryDto',
].forEach((requiredToken) => {
  if (!sources.api.includes(requiredToken)) {
    throw new Error(`Company onboarding adapter must consume the formal query/count contract: ${requiredToken}`);
  }
});

[
  'statusCounts:',
  'latestListRequestIdRef',
  'requestId !== latestListRequestIdRef.current',
].forEach((requiredToken) => {
  if (!sources.hook.includes(requiredToken)) {
    throw new Error(`Company onboarding hook must retain server state and ignore stale responses: ${requiredToken}`);
  }
});

[
  'SearchCard',
  'AdminTimeRangeFilter',
  'companyOnboardingTabs.map',
  'listData.statusCounts',
  'keyword:',
  'dateFrom:',
  'dateTo:',
  'void refreshRows(nextQuery)',
].forEach((requiredToken) => {
  if (!sources.page.includes(requiredToken)) {
    throw new Error(`Company onboarding page must render server query/count state: ${requiredToken}`);
  }
});

[
  'filterCompanyOnboardingRows',
  'searchCompanyOnboardingRows',
  'statusCounts: {',
  'items.filter(',
  'items.reduce(',
].forEach((forbiddenToken) => {
  if (sources.page.includes(forbiddenToken)) {
    throw new Error(`Company onboarding page must not reconstruct filter/count data in the browser: ${forbiddenToken}`);
  }
});

console.log('admin company onboarding query/count truth guard passed');
