import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const adapter = readFileSync(join(root, 'src/features/enterprise-pages/filters/enterprise-list-filter-adapter.ts'), 'utf8');
const applications = readFileSync(join(root, 'src/features/enterprise-pages/applications-management-board.tsx'), 'utf8');
const interviews = readFileSync(join(root, 'src/features/enterprise-pages/interviews-management-board.tsx'), 'utf8');

assert.match(adapter, /EnterpriseListFilterContract/);
assert.match(adapter, /normalizeEnterpriseListFilter/);
assert.match(adapter, /resetEnterpriseListFilter/);
for (const page of [applications, interviews]) {
  assert.match(page, /normalizeEnterpriseListFilter/);
  assert.match(page, /resetEnterpriseListFilter/);
  assert.doesNotMatch(page, /fetch\(/);
}

console.log('enterprise filter rollup source verification passed');
