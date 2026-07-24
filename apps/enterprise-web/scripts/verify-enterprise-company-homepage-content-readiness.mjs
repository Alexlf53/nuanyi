import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shell = readFileSync(join(root, 'src/features/enterprise-pages/company-homepage-board.tsx'), 'utf8');
const contentShell = readFileSync(join(root, 'src/features/enterprise-pages/company-content-shell.tsx'), 'utf8');

const stoppedRoutes = [
  'business',
];

for (const route of stoppedRoutes) {
  const page = readFileSync(join(root, `src/app/(enterprise)/company/${route}/page.tsx`), 'utf8');
  assert.match(page, /redirect\('\/company'\)/, `${route} must redirect to company homepage`);
  assert.doesNotMatch(page, /Board|ProtectedEnterprisePage/);
}

for (const path of ['/company/work-schedule', '/company/benefits', '/company/introduction', '/company/album', '/company/talent-development']) {
  assert.match(contentShell, new RegExp(path.replaceAll('/', '\\/')));
}
assert.doesNotMatch(shell, /\/company\/business/);

console.log('enterprise company homepage content readiness verification passed');
