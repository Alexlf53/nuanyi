import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const apiClientSource = readFileSync(join(projectRoot, 'src/features/platform-pages/leads/lead-pool-api-client.ts'), 'utf8');
const apiSource = readFileSync(join(projectRoot, 'src/features/platform-pages/leads/lead-pool-api.ts'), 'utf8');
const pageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/leads/leads-page.tsx'), 'utf8');

[
  'statusCounts?: {',
  'total: number;',
  'pending_assignment: number;',
  'pending_follow: number;',
  'following: number;',
  'completed: number;',
].forEach((token) => {
  if (!apiClientSource.includes(token)) {
    throw new Error(`lead API status-count contract is missing: ${token}`);
  }
});

[
  'statusCounts: {',
  'all: data.statusCounts.total,',
  'pending_assignment: data.statusCounts.pending_assignment,',
].forEach((token) => {
  if (!apiSource.includes(token)) {
    throw new Error(`lead API adapter must pass through API status counts: ${token}`);
  }
});

[
  'setTabCounts(result.statusCounts ?? null);',
  'buildCountedAdminTabItems(leadStatusTabItems, tabCounts)',
  'buildAdminTabItems(leadStatusTabItems)',
].forEach((token) => {
  if (!pageSource.includes(token)) {
    throw new Error(`lead page must consume status counts from the API: ${token}`);
  }
});

[
  'Tab 角标为当前页统计',
  '服务端共 {pagination.total} 条',
  'rows.forEach((row) =>',
  'all: rows.length',
].forEach((token) => {
  if (pageSource.includes(token)) {
    throw new Error(`lead page must not derive stable tab counts from current rows: ${token}`);
  }
});

console.log('admin lead tab count truth guard passed');
