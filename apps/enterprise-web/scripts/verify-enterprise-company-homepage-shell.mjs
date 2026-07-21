import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const navigation = readFileSync(join(root, 'src/features/navigation/enterprise-navigation.ts'), 'utf8');
const homepage = readFileSync(join(root, 'src/app/(enterprise)/company/page.tsx'), 'utf8');
const shell = readFileSync(join(root, 'src/features/enterprise-pages/company-homepage-board.tsx'), 'utf8');

assert.match(navigation, /label: '公司信息'/);
assert.match(navigation, /label: '企业认证',\s+href: '\/company\/profile'/);
assert.match(navigation, /label: '企业资料',\s+href: '\/company'/);
assert.match(homepage, /CompanyHomepageBoard/);
assert.equal(existsSync(join(root, 'src/app/(enterprise)/company/profile/page.tsx')), true);
assert.match(shell, /href="\/company\/album"/);
assert.match(shell, /href="\/company\/benefits"/);
assert.match(shell, /href="\/company\/introduction"/);
assert.match(shell, /href="\/company\/talent-development"/);
assert.doesNotMatch(shell, /主营业务|\/company\/business|准备状态/);

assert.doesNotMatch(shell, /公司基本信息/);
assert.doesNotMatch(shell, /href: '\/company\/profile'/);

assert.doesNotMatch(shell, /Typography\.Title level=\{2\}/);
console.log('enterprise company homepage shell verification passed');
