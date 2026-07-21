import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const sources = {
  page: readFileSync(join(projectRoot, 'src/features/platform-pages/interviews/interviews-page.tsx'), 'utf8'),
  client: readFileSync(join(projectRoot, 'src/features/platform-pages/interviews/interview-admin-client.ts'), 'utf8'),
  adapter: readFileSync(join(projectRoot, 'src/features/platform-pages/interviews/interview-admin-adapter.ts'), 'utf8'),
  contract: readFileSync(join(projectRoot, 'src/features/platform-pages/interviews/interview-admin-contract.ts'), 'utf8'),
} as const;

for (const token of [
  "params.set('keyword', query.keyword.trim())",
  "params.set('status', query.status)",
  "params.set('page', String(query.page))",
  "params.set('pageSize', String(query.pageSize))",
  'page.pagination',
  'listAdminInterviews(query)',
  'const latestListRequestIdRef = useRef(0)',
  'if (requestId !== latestListRequestIdRef.current) {',
  'total: pagination.totalItems',
]) {
  if (!Object.values(sources).some((source) => source.includes(token))) {
    throw new Error(`Admin interview page must consume server query/pagination with stale-request protection: ${token}`);
  }
}

for (const token of ['requireAdminBearer: true', 'AdminInterviewApiError']) {
  if (!sources.client.includes(token)) {
    throw new Error(`Admin interview client must preserve Bearer transport and structured errors: ${token}`);
  }
}

for (const forbiddenToken of [
  'rows.filter(',
  'pagination={false}',
  '改期',
  '标记到面',
  '再次邀约',
  'disabled title={selectedDetail.actionViewModel.disabledReason',
]) {
  if (sources.page.includes(forbiddenToken)) {
    throw new Error(`Admin interview page must not retain unsupported action or browser filtering: ${forbiddenToken}`);
  }
}

if (!sources.contract.includes('page: number;') || !sources.contract.includes('pageSize: number;') || !sources.contract.includes('pagination:')) {
  throw new Error('Admin interview contract must require explicit pagination.');
}

console.log('admin interview pagination/actions guard passed');
