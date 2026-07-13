import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const read = (file: string) => readFileSync(join(projectRoot, file), 'utf8');

const adapter = read('src/features/platform-pages/audit/job-audit-api.ts');
const page = read('src/features/platform-pages/audit/job-audit-page.tsx');
const table = read('src/features/platform-pages/audit/job-audit-table.tsx');

[
  'page?: number',
  'pageSize?: number',
  "params.set('page', String(page))",
  "params.set('pageSize', String(pageSize))",
  'pagination: {',
].forEach((token) => {
  if (!adapter.includes(token)) {
    throw new Error(`Job audit pagination adapter is missing: ${token}`);
  }
});

[
  'const [page, setPage] = useState(1)',
  'const [pageSize, setPageSize] = useState(20)',
  'setPage(1)',
  'pagination={pagination}',
].forEach((token) => {
  if (!page.includes(token)) {
    throw new Error(`Job audit page must consume API pagination: ${token}`);
  }
});

[
  'pagination: {',
  'current: pagination.page',
  'pageSize: pagination.pageSize',
  'total: pagination.total',
  'showTotal:',
  'onChange: onPageChange',
].forEach((token) => {
  if (!table.includes(token)) {
    throw new Error(`Job audit table must render API pagination: ${token}`);
  }
});

console.log('admin job audit pagination readback source guard passed');
