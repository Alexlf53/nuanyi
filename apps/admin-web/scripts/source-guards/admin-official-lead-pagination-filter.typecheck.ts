import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  page: readFileSync(join(projectRoot, 'src/features/platform-pages/official-leads/official-leads-page.tsx'), 'utf8'),
  client: readFileSync(join(projectRoot, 'src/features/platform-pages/official-leads/official-leads-api-client.ts'), 'utf8'),
  api: readFileSync(join(projectRoot, 'src/features/platform-pages/official-leads/official-leads-api.ts'), 'utf8'),
  contract: readFileSync(join(projectRoot, 'src/features/platform-pages/official-leads/official-leads-contract.ts'), 'utf8'),
} as const;

[
  "params.set('identity', toIdentity(kind))",
  "params.set('status', query.leadStatus)",
  'params.set(\'keyword\', query.keyword.trim())',
  "params.set('dateFrom', query.dateRange[0])",
  "params.set('dateTo', query.dateRange[1])",
  "params.set('page', String(query.page))",
  "params.set('pageSize', String(query.pageSize))",
  'statusCounts: page.statusCounts',
].forEach((requiredToken) => {
  if (!sources.client.includes(requiredToken) && !sources.api.includes(requiredToken)) {
    throw new Error(`Official lead adapter must pass through server query/aggregation contract: ${requiredToken}`);
  }
});

[
  'current: listResult.pagination.page',
  'total: listResult.pagination.totalItems',
  'buildCountedAdminTabItems(',
  'listResult.statusCounts',
  'const latestListRequestIdRef = useRef(0)',
  'if (requestId !== latestListRequestIdRef.current) {',
].forEach((requiredToken) => {
  if (!sources.page.includes(requiredToken)) {
    throw new Error(`Official lead page must consume server pagination/counts with stale-request protection: ${requiredToken}`);
  }
});

[
  'pagination={{ pageSize: 10',
  'rows.length',
  'rows.forEach',
  'rows.filter',
].forEach((forbiddenToken) => {
  if (sources.page.includes(forbiddenToken)) {
    throw new Error(`Official lead page must not use browser pagination or local tab counts: ${forbiddenToken}`);
  }
});

if (!sources.contract.includes('page: number;') || !sources.contract.includes('pageSize: number;') || !sources.contract.includes('statusCounts:')) {
  throw new Error('Official lead contract must require server pagination and statusCounts.');
}

if (!sources.client.includes('requireAdminBearer: true') || !sources.client.includes('OfficialLeadsApiError')) {
  throw new Error('Official lead client must preserve Bearer transport and structured errors.');
}

console.log('admin official lead pagination/filter guard passed');
