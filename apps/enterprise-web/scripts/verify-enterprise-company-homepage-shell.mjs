import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const navigation = readFileSync(join(root, 'src/features/navigation/enterprise-navigation.ts'), 'utf8');
const homepage = readFileSync(join(root, 'src/app/(enterprise)/company/page.tsx'), 'utf8');
const shell = readFileSync(join(root, 'src/features/enterprise-pages/company-homepage-board.tsx'), 'utf8');
const styles = readFileSync(join(root, 'src/app/globals.css'), 'utf8');

assert.match(navigation, /label: '公司信息'/);
assert.match(navigation, /label: '公司认证',\s+href: '\/company\/profile'/);
assert.match(navigation, /label: '公司主页',\s+href: '\/company'/);
assert.doesNotMatch(navigation, /label: '企业资料'/);
assert.match(homepage, /CompanyHomepageBoard/);
assert.equal(existsSync(join(root, 'src/app/(enterprise)/company/profile/page.tsx')), true);
[
  '公司福利',
  '公司介绍',
  '主营业务',
  '公司相册',
  '人才发展',
].forEach((label) => assert.ok(shell.includes(label), `company homepage must include: ${label}`));

assert.doesNotMatch(shell, /公司基本信息/);
assert.doesNotMatch(shell, /href: '\/company\/profile'/);

assert.doesNotMatch(shell, /Typography\.Title level=\{2\}/);
assert.match(shell, /enterprise-company-homepage-layout/);
assert.match(shell, /enterprise-company-homepage-navigation/);
assert.match(shell, /enterprise-company-homepage-detail/);
assert.match(styles, /grid-template-columns: minmax\(240px, 0\.38fr\) minmax\(0, 1fr\);/);

console.log('enterprise company homepage shell verification passed');
