import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const page = readFileSync(join(projectRoot, 'src/features/platform-pages/candidates/candidates-page.tsx'), 'utf8');
const api = readFileSync(join(projectRoot, 'src/features/platform-pages/candidates/candidate-pool-api.ts'), 'utf8');

for (const token of [
  "params.set('keyword', keyword)",
  "params.set('page', String(query.page))",
  "params.set('pageSize', String(query.pageSize))",
  'pagination: data.pagination',
  'const latestListRequestIdRef = useRef(0)',
  'if (requestId !== latestListRequestIdRef.current) {',
  'paginationByKind.candidate',
  'paginationByKind.company',
  'paginationByKind.job',
]) {
  if (!api.includes(token) && !page.includes(token)) {
    throw new Error(`Entity management must consume server pagination/query truth: ${token}`);
  }
}

for (const token of [
  'requireAdminBearer: true',
  'EntityManagementApiError',
]) {
  if (!api.includes(token)) {
    throw new Error(`Entity management must preserve structured Bearer API errors: ${token}`);
  }
}

for (const forbiddenToken of [
  'pagination={{ pageSize: 10',
  'activeRows.slice(',
  'activeRows.filter(',
  'rowsByKind.candidate.filter(',
  'rowsByKind.company.filter(',
  'rowsByKind.job.filter(',
  'data.items.length',
]) {
  if (page.includes(forbiddenToken) || api.includes(forbiddenToken)) {
    throw new Error(`Entity management must not use browser pagination/local filtering/fake totals: ${forbiddenToken}`);
  }
}

if (!api.includes('pagination: {') || !api.includes('totalItems: number;') || !api.includes('totalPages: number;')) {
  throw new Error('Entity management adapter must expose API pagination metadata.');
}

console.log('admin entity management pagination guard passed');
