import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const operationLogApiSource = readFileSync(join(projectRoot, 'src/features/platform-pages/settings/operation-log-api.ts'), 'utf8');
const logsPageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/settings/logs-page.tsx'), 'utf8');

[
  "params.set('page', String(query.page))",
  "params.set('pageSize', String(query.pageSize))",
  'pagination: data.pagination',
].forEach((requiredToken) => {
  if (!operationLogApiSource.includes(requiredToken)) {
    throw new Error(`Operation-log API must retain server pagination: ${requiredToken}`);
  }
});

[
  'pagination.totalItems',
  'pagination.page',
  'pagination.pageSize',
  'onChange={handleTablePageChange}',
].forEach((requiredToken) => {
  if (!logsPageSource.includes(requiredToken)) {
    throw new Error(`Operation-log page must use server pagination: ${requiredToken}`);
  }
});

if (logsPageSource.includes('pagination={false}')) {
  throw new Error('Operation-log page must not disable pagination');
}

console.log('admin operation-log pagination guard passed');
