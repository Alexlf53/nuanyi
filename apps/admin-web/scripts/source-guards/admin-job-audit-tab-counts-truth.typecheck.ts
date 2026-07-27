import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const read = (file: string) => readFileSync(join(projectRoot, file), 'utf8');
const adapter = read('src/features/platform-pages/audit/job-audit-api.ts');
const client = read('src/features/platform-pages/audit/job-audit-client.ts');
const page = read('src/features/platform-pages/audit/job-audit-page.tsx');
const acceptance = read('scripts/acceptance/admin-job-audit-pagination-readback.mjs');

[
  'statusCounts: JobPostingAuditStatusCountsDto',
  'export function mapJobAuditStatusCountsForTabs',
  'all: statusCounts.total',
  'pending: statusCounts.pending_audit',
  'approved: statusCounts.approved',
  'rejected: statusCounts.audit_rejected',
  'statusCounts: mapJobAuditStatusCountsForTabs(response.statusCounts)',
].forEach((token) => {
  if (!adapter.includes(token) && !client.includes(token)) {
    throw new Error(`Job audit tab counts contract is missing: ${token}`);
  }
});

[
  'payload.data.statusCounts',
  "'total', 'pending_audit', 'approved', 'audit_rejected'",
  'statusCounts changed with status=',
  'statusCounts changed with page=2',
].forEach((token) => {
  if (!acceptance.includes(token)) {
    throw new Error(`Job audit runtime acceptance must verify complete statusCounts: ${token}`);
  }
});

[
  'setTabCounts(result.statusCounts);',
  'setTotal(result.pagination.total);',
].forEach((token) => {
  if (!page.includes(token)) {
    throw new Error(`Job audit page must consume server response truth: ${token}`);
  }
});

[
  'setTabCounts((current) => ({ ...current',
  'rows.filter(',
  'rows.reduce(',
].forEach((forbiddenToken) => {
  if (page.includes(forbiddenToken)) {
    throw new Error(`Job audit page must not derive tab counts from current-page rows: ${forbiddenToken}`);
  }
});

[
  "params.set('status', statusParam)",
  "params.set('keyword', query.keyword.trim())",
  "params.set('page', String(page))",
  "params.set('pageSize', String(pageSize))",
].forEach((token) => {
  if (!adapter.includes(token)) {
    throw new Error(`Job audit query must remain server-side: ${token}`);
  }
});

console.log('admin job audit tab counts truth guard passed');
