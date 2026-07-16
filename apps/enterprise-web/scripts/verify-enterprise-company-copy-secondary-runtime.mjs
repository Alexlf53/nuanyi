import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const readSource = (path) => readFileSync(join(root, path), 'utf8');

const dashboardSummary = readSource('src/features/enterprise-shell/dashboard-summary-cards.tsx');
const accounts = readSource('src/features/enterprise-pages/accounts-management-board.tsx');
const rbac = readSource('src/features/enterprise-pages/enterprise-rbac-client.ts');
const interviews = readSource('src/features/enterprise-pages/interviews/interview-detail-sections.tsx');
const addressBook = readSource('src/features/enterprise-pages/jobs/job-publish-address-book.ts');
const deliveries = readSource('src/features/enterprise-pages/applications-management-board.config.tsx');
const workbench = readSource('src/features/enterprise-pages/dashboard/workbench-management-adapter.ts');
const onboardingHelpers = readSource('src/features/enterprise-pages/company/company-onboarding-helpers.ts');

[
  [dashboardSummary, '正在读取公司工作台数据。'],
  [accounts, "title: '公司账号'"],
  [accounts, '具备账号管理权限的账号可维护招聘账号、角色分配和账号启停。'],
  [rbac, "label: '公司资料查看'"],
  [rbac, "label: '公司资料编辑'"],
  [interviews, "label: '所属公司'"],
  [addressBook, "label: '公司注册地址'"],
  [deliveries, '当前仅展示公司可见的简历匹配进度。'],
  [workbench, '平台客服协助处理后需要公司侧确认的记录'],
  [onboardingHelpers, '公司logo-暖益科技.png'],
].forEach(([source, expected]) => assert.ok(source.includes(expected), `missing company copy: ${expected}`));

assert.doesNotMatch(accounts, /title: '企业账号'/);
assert.doesNotMatch(rbac, /label: '企业资料查看'|label: '企业资料编辑'/);
assert.doesNotMatch(interviews, /label: '所属企业'/);
assert.doesNotMatch(addressBook, /label: '企业注册地址'/);
assert.doesNotMatch(deliveries, /当前仅展示企业可见的简历匹配进度。/);

console.log('enterprise company secondary runtime copy verification passed');
