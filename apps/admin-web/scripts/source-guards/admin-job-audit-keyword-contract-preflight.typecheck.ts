import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const read = (path: string) => readFileSync(join(projectRoot, path), 'utf8');
const adapter = read('src/features/platform-pages/audit/job-audit-api.ts');
const page = read('src/features/platform-pages/audit/job-audit-page.tsx');
const apiController = read('../../apps/api/src/modules/apps/admin/jobs/job-posting.controller.ts');

for (const required of [
  'keyword?: string',
  "params.set('keyword', query.keyword.trim())",
  "params.set('page', String(page))",
  "params.set('pageSize', String(pageSize))",
]) {
  if (!adapter.includes(required)) {
    throw new Error(`Job audit keyword preflight missing API query boundary: ${required}`);
  }
}

if (page.includes('rows.filter(') || page.includes('const visibleRows =')) {
  throw new Error('Job audit keyword preflight must not allow local rows.filter fallback.');
}

if (!/keyword\?:\s*string/u.test(apiController)) {
  throw new Error('Job audit API must keep the keyword query contract consumed by the admin adapter.');
}

console.log('admin job audit keyword contract readback passed');
