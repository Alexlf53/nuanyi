import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shell = readFileSync(join(root, 'src/features/enterprise-pages/company-homepage-board.tsx'), 'utf8');
const benefits = readFileSync(join(root, 'src/app/(enterprise)/company/benefits/page.tsx'), 'utf8');

assert.match(shell, /href="\/company\/album"/);
assert.doesNotMatch(shell, /\/company\/benefits|福利待遇/);
assert.match(benefits, /redirect\('\/company'\)/);
assert.doesNotMatch(benefits, /CompanyBenefitsBoard|ProtectedEnterprisePage/);

console.log('enterprise company homepage basic and benefits verification passed');
