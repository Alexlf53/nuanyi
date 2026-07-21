import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const pages = [
  ['jobs-management-board.tsx', 'loadJobs'],
  ['applications-management-board.tsx', 'loadDeliveries'],
  ['interviews-management-board.tsx', 'loadInterviews'],
  ['candidates-management-board.tsx', 'loadCandidates'],
];

for (const [file, loader] of pages) {
  const source = readFileSync(join(root, 'src/features/enterprise-pages', file), 'utf8');
  assert.match(source, /useEnterpriseListRequestSequence/, `${file} must use the shared request sequence`);
  assert.match(source, /const requestId = beginRequest\(\)/, `${file} must issue a sequence id`);
  assert.match(source, /isLatestRequest\(requestId\)/, `${file} must ignore stale list responses`);
  assert.match(source, new RegExp(`void ${loader}\\(`), `${file} must keep filters, paging, and refresh on one loader`);
}

console.log('enterprise list request race protection verification passed');
