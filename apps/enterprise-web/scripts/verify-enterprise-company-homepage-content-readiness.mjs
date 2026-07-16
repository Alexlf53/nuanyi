import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const shell = readFileSync(join(root, 'src/features/enterprise-pages/company-homepage-board.tsx'), 'utf8');
const readiness = readFileSync(join(root, 'src/features/enterprise-pages/company-content-readiness-board.tsx'), 'utf8');

const sections = [
  ['公司介绍', '/company/introduction', 'introduction'],
  ['主营业务', '/company/business', 'business'],
  ['公司相册', '/company/album', 'album'],
  ['人才发展', '/company/talent-development', 'talent-development'],
];

for (const [label, href, route] of sections) {
  assert.ok(shell.includes(`title: '${label}'`), `company homepage must retain ${label}`);
  assert.ok(shell.includes(`href: '${href}'`), `company homepage must link ${label}`);
  assert.equal(existsSync(join(root, `src/app/company/${route}/page.tsx`)), true);
}

assert.match(readiness, /暂不支持保存/);
assert.match(readiness, /不会保存或展示本地临时数据/);
assert.doesNotMatch(readiness, /saveCompanyProfile|<Form|htmlType="submit"|Upload/);

console.log('enterprise company homepage content readiness verification passed');
