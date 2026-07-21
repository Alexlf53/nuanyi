import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shell = readFileSync(join(root, 'src/features/enterprise-pages/company-homepage-board.tsx'), 'utf8');

const stoppedRoutes = [
  'business',
];

for (const route of stoppedRoutes) {
  const page = readFileSync(join(root, `src/app/(enterprise)/company/${route}/page.tsx`), 'utf8');
  assert.match(page, /redirect\('\/company'\)/, `${route} must redirect to company homepage`);
  assert.doesNotMatch(page, /Board|ProtectedEnterprisePage/);
}

assert.match(shell, /href="\/company\/album"/);
assert.match(shell, /href="\/company\/benefits"/);
assert.match(shell, /href="\/company\/introduction"/);
assert.match(shell, /href="\/company\/talent-development"/);
assert.doesNotMatch(shell, /\/company\/business/);

console.log('enterprise company homepage content readiness verification passed');
