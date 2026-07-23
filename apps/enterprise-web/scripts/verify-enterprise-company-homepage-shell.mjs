import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const navigation = readFileSync(join(root, 'src/features/navigation/enterprise-navigation.ts'), 'utf8');
const homepage = readFileSync(join(root, 'src/app/(enterprise)/company/page.tsx'), 'utf8');
const shell = readFileSync(join(root, 'src/features/enterprise-pages/company-homepage-board.tsx'), 'utf8');
const contentShell = readFileSync(join(root, 'src/features/enterprise-pages/company-content-shell.tsx'), 'utf8');

assert.match(navigation, /label: '公司信息'/);
assert.match(navigation, /label: '公司认证',\s+href: '\/company\/profile'/);
assert.match(navigation, /label: '公司主页',\s+href: '\/company'/);
assert.match(homepage, /CompanyHomepageBoard/);
assert.equal(existsSync(join(root, 'src/app/(enterprise)/company/profile/page.tsx')), true);
for (const path of ['/company/work-schedule', '/company/benefits', '/company/introduction', '/company/album', '/company/talent-development']) {
  assert.match(contentShell, new RegExp(path.replaceAll('/', '\\/')));
}
assert.match(contentShell, /enterprise-company-content-nav-item/);
assert.match(contentShell, /aria-current=\{isActive \? 'page' : undefined\}/);
assert.doesNotMatch(contentShell, /<Menu|selectedKeys/);
assert.match(shell, /CompanyWorkScheduleBoard/);
assert.doesNotMatch(shell, /主营业务|\/company\/business|准备状态/);

assert.doesNotMatch(shell, /公司基本信息/);
assert.doesNotMatch(shell, /href: '\/company\/profile'/);

assert.doesNotMatch(shell, /Typography\.Title level=\{2\}/);
console.log('enterprise company homepage shell verification passed');
