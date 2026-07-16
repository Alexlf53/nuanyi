import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  navigation: 'src/features/navigation/enterprise-navigation.ts',
  shell: 'src/features/enterprise-shell/enterprise-shell.tsx',
  pageSection: 'src/features/enterprise-pages/page-section.tsx',
  accountsBoard: 'src/features/enterprise-pages/accounts-management-board.tsx',
  dashboardBoard: 'src/features/enterprise-pages/dashboard-workbench-board.tsx',
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  publishPage: 'src/features/enterprise-pages/jobs/job-publish-page.tsx',
  interviewsBoard: 'src/features/enterprise-pages/interviews-management-board.tsx',
  rolesBoard: 'src/features/enterprise-pages/roles-management-board.tsx',
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsBoardConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  companyPage: 'src/app/company/page.tsx',
  applicationsPage: 'src/app/applications/page.tsx',
  interviewsPage: 'src/app/interviews/page.tsx',
  settingsAccountsPage: 'src/app/settings/accounts/page.tsx',
  settingsRolesPage: 'src/app/settings/roles/page.tsx',
  jobsNewPage: 'src/app/jobs/new/page.tsx',
  jobsEditPage: 'src/app/jobs/[jobId]/edit/page.tsx',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const requiredToken of [
  'export function getActiveNavigationLeafItem',
  'export function buildEnterpriseBreadcrumbItems',
  '企业资料',
  '企业认证',
  '职位管理',
  '职位列表',
  '收到的简历',
  '面试管理',
  '面试邀请',
  'currentPageMatchesLeaf',
  "{ key: activeItem.key, label: activeItem.label, href: activeItem.href }",
]) {
  if (!source.navigation.includes(requiredToken)) {
    violations.push(`enterprise-navigation.ts must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  '<Link href={item.href}>{item.label}</Link>',
  'aria-current="page"',
  '<h1 className="sr-only">{accessiblePageTitle}</h1>',
]) {
  if (!source.shell.includes(requiredToken)) {
    violations.push(`enterprise-shell.tsx must include "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  'Typography.Title level={2}',
  '<Breadcrumb',
  'breadcrumb:',
]) {
  if (source.pageSection.includes(forbiddenToken)) {
    violations.push(`page-section.tsx must not keep "${forbiddenToken}" after breadcrumb/title cleanup.`);
  }
}

if (!source.pageSection.includes('<h1 className="sr-only">{title}</h1>')) {
  violations.push('page-section.tsx must keep an sr-only h1 for accessibility.');
}

if (source.dashboardBoard.includes('breadcrumb={')) {
  violations.push('dashboard-workbench-board.tsx must not pass breadcrumb props after shell breadcrumb standardization.');
}

if (source.interviewsBoard.includes('breadcrumb={')) {
  violations.push('interviews-management-board.tsx must not pass breadcrumb props after shell breadcrumb standardization.');
}

if (source.applicationsBoard.includes('breadcrumb={')) {
  violations.push('applications-management-board.tsx must not pass breadcrumb props after shell breadcrumb standardization.');
}

if (source.accountsBoard.includes('breadcrumb={')) {
  violations.push('accounts-management-board.tsx must not pass breadcrumb props after shell breadcrumb standardization.');
}

if (source.rolesBoard.includes('breadcrumb={')) {
  violations.push('roles-management-board.tsx must not pass breadcrumb props after shell breadcrumb standardization.');
}

if (source.publishPage.includes('Typography.Title level={4}')) {
  violations.push('job-publish-page.tsx must remove the repeated visible page title.');
}

if (!source.publishPage.includes('<h1 className="sr-only">{input.mode === \'edit\' ? \'编辑职位\' : \'发布职位\'}</h1>')) {
  violations.push('job-publish-page.tsx must preserve an sr-only h1.');
}

if (source.jobsBoard.includes('title="职位列表"')) {
  violations.push('jobs-management-board.tsx must remove the repeated visible page title from the list card.');
}

if (!source.jobsBoard.includes('<h1 className="sr-only">职位列表</h1>')) {
  violations.push('jobs-management-board.tsx must preserve an sr-only page heading.');
}

if (!source.companyPage.includes('pageTitle="企业认证"')) {
  violations.push('company/page.tsx must align the breadcrumb title to "企业认证".');
}

for (const [name, content, activeHref] of [
  ['applications/page.tsx', source.applicationsPage, 'activeHref="/applications"'],
  ['interviews/page.tsx', source.interviewsPage, 'activeHref="/interviews"'],
  ['settings/accounts/page.tsx', source.settingsAccountsPage, 'activeHref="/settings/accounts"'],
  ['settings/roles/page.tsx', source.settingsRolesPage, 'activeHref="/settings/roles"'],
]) {
  if (!content.includes(activeHref)) {
    violations.push(`${name} must keep shell breadcrumb active href token "${activeHref}".`);
  }
  if (content.includes('pageTitle=')) {
    violations.push(`${name} must not override list breadcrumb pageTitle unless it is a real child page.`);
  }
}

for (const [name, content, title] of [
  ['applications-management-board.tsx', `${source.applicationsBoard}\n${source.applicationsBoardConfig}`, '简历详情'],
  ['interviews-management-board.tsx', source.interviewsBoard, '面试详情'],
]) {
  if (!content.includes('<Drawer') || !content.includes(title)) {
    violations.push(`${name} must keep ${title} as an in-page Drawer, not a separate breadcrumb page.`);
  }
  if (content.includes('<Breadcrumb') || content.includes('pageTitle=')) {
    violations.push(`${name} detail Drawer must not own breadcrumb/pageTitle after shell standardization.`);
  }
}

for (const [name, tokens] of [
  ['/company breadcrumb', ['企业资料', '企业认证']],
  ['/applications breadcrumb', ['职位管理', '收到的简历']],
  ['/interviews breadcrumb', ['面试管理', '面试邀请']],
  ['/settings/accounts breadcrumb', ['账号与管理', '账号列表']],
  ['/settings/roles breadcrumb', ['账号与管理', '角色列表']],
]) {
  for (const token of tokens) {
    if (!source.navigation.includes(token)) {
      violations.push(`${name} must include navigation token "${token}".`);
    }
  }
}

for (const requiredToken of [
  'activeHref="/jobs"',
  'pageTitle="发布职位"',
]) {
  if (!source.jobsNewPage.includes(requiredToken)) {
    violations.push(`/jobs/new breadcrumb contract must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  '职位管理',
  '职位列表',
  '发布职位',
]) {
  if (!source.navigation.includes(requiredToken) && !source.jobsNewPage.includes(requiredToken)) {
    violations.push(`/jobs/new breadcrumb labels must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'activeHref="/jobs"',
  'pageTitle="编辑职位"',
]) {
  if (!source.jobsEditPage.includes(requiredToken)) {
    violations.push(`/jobs/[jobId]/edit breadcrumb contract must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  '职位管理',
  '职位列表',
  '编辑职位',
]) {
  if (!source.navigation.includes(requiredToken) && !source.jobsEditPage.includes(requiredToken)) {
    violations.push(`/jobs/[jobId]/edit breadcrumb labels must include "${requiredToken}".`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise clickable breadcrumb/title cleanup guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise clickable breadcrumb/title cleanup guard passed.');
