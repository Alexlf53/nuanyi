import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  page: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/audit-page.tsx'), 'utf8'),
  hook: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/use-company-onboarding-audit.ts'), 'utf8'),
  api: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/company-onboarding-api.ts'), 'utf8'),
  table: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/company-audit-table.tsx'), 'utf8'),
} as const;

[
  "const PLATFORM_PENDING_STATUS: CompanyOnboardingListQuery['status'] = 'platform_pending'",
  'page: 1',
  'pageSize: 20',
  'const applied = await loadRows(query)',
  "status: key === 'pending' ? PLATFORM_PENDING_STATUS : undefined",
  'current: listData.pagination.page',
  'total: listData.pagination.totalItems',
  'items={tabItems}',
].forEach((requiredToken) => {
  if (!sources.page.includes(requiredToken)) {
    throw new Error(`Company onboarding page must keep server pagination truth: ${requiredToken}`);
  }
});

[
  'companyOnboardingApi.list(query)',
  'pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0 }',
  'await reloadRows()',
  'const latestListRequestIdRef = useRef(0)',
  'const requestId = latestListRequestIdRef.current + 1',
  'if (requestId !== latestListRequestIdRef.current) {',
  'return false;',
].forEach((requiredToken) => {
  if (!sources.hook.includes(requiredToken)) {
    throw new Error(`Company onboarding hook must keep current-query readback: ${requiredToken}`);
  }
});

if (!sources.page.includes('const applied = await loadRows(query)') || !sources.page.includes('if (!applied) {')) {
  throw new Error('Company onboarding page must ignore stale list completion before updating its error state.');
}

[
  "params.set('auditType', 'company_onboarding')",
  "params.set('page', String(query.page))",
  "params.set('pageSize', String(query.pageSize))",
  "params.set('status', query.status)",
  'totalItems: page.pagination.totalItems',
].forEach((requiredToken) => {
  if (!sources.api.includes(requiredToken)) {
    throw new Error(`Company onboarding adapter must pass through API pagination: ${requiredToken}`);
  }
});

[
  'pagination={pagination}',
  'onChange={onPageChange}',
].forEach((requiredToken) => {
  if (!sources.table.includes(requiredToken)) {
    throw new Error(`Company onboarding table must use controlled server pagination: ${requiredToken}`);
  }
});

[
  'filterCompanyOnboardingRows',
  'searchCompanyOnboardingRows',
  'count: filterCompanyOnboardingRows',
  'visibleRows',
  'tabFilteredRows',
].forEach((forbiddenToken) => {
  if (sources.page.includes(forbiddenToken)) {
    throw new Error(`Company onboarding page must not retain browser filtering or tab counts: ${forbiddenToken}`);
  }
});

console.log('admin company onboarding pagination truth guard passed');
