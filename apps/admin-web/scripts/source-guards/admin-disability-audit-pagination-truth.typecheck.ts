import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  page: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/disability-certification-audit-page.tsx'), 'utf8'),
  api: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/disability-certification-audit-api.ts'), 'utf8'),
  types: readFileSync(join(projectRoot, 'src/features/platform-pages/audit/disability-certification-audit-types.ts'), 'utf8'),
} as const;

[
  'page: 1',
  'pageSize: 20',
  'const latestListRequestIdRef = useRef(0)',
  'const requestId = latestListRequestIdRef.current + 1',
  'if (requestId !== latestListRequestIdRef.current) {',
  'current: listResult.pagination.page',
  'pageSize: listResult.pagination.pageSize',
  'total: listResult.pagination.totalItems',
  'counts={listResult.tabCounts}',
  'onChange={handleTableChange}',
].forEach((requiredToken) => {
  if (!sources.page.includes(requiredToken)) {
    throw new Error(`Disability audit page must keep server pagination truth: ${requiredToken}`);
  }
});

[
  "params.set('page', String(query.page))",
  "params.set('pageSize', String(query.pageSize))",
  'pagination: page.pagination',
  'mapStatusCountsForTabs(page.statusCounts)',
].forEach((requiredToken) => {
  if (!sources.api.includes(requiredToken)) {
    throw new Error(`Disability audit adapter must consume API pagination/statusCounts: ${requiredToken}`);
  }
});

[
  'page: number;',
  'pageSize: number;',
  'totalItems: number;',
].forEach((requiredToken) => {
  if (!sources.types.includes(requiredToken)) {
    throw new Error(`Disability audit contract must retain server pagination field: ${requiredToken}`);
  }
});

[
  "params.set('pageSize', '50')",
  'pagination={{ pageSize: 10',
  'buildDisabilityCertificationAuditTabCounts(',
].forEach((forbiddenToken) => {
  if (sources.page.includes(forbiddenToken) || sources.api.includes(forbiddenToken)) {
    throw new Error(`Disability audit runtime must not keep fixed/local pagination: ${forbiddenToken}`);
  }
});

console.log('admin disability audit pagination truth guard passed');
