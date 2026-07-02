import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  globals: 'src/app/globals.css',
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  deliveryPolicy: 'src/features/enterprise-pages/applications/delivery-policy.ts',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  accountsBoard: 'src/features/enterprise-pages/accounts-management-board.tsx',
  rolesBoard: 'src/features/enterprise-pages/roles-management-board.tsx',
  filterLayout: 'src/features/enterprise-pages/filters/enterprise-filter-layout.ts',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const requiredToken of [
  "export const ENTERPRISE_FILTER_FORM_CLASS_NAME = 'enterprise-filter-form'",
  "export const ENTERPRISE_FILTER_GRID_CLASS_NAME = 'enterprise-filter-grid'",
  "export const ENTERPRISE_FILTER_ACTIONS_CLASS_NAME = 'enterprise-filter-actions'",
  "export const ENTERPRISE_TAB_ACTION_BAR_CLASS_NAME = 'enterprise-tab-action-bar'",
]) {
  if (!source.filterLayout.includes(requiredToken)) {
    violations.push(`enterprise-filter-layout.ts must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  '.enterprise-filter-grid',
  '.enterprise-filter-item',
  '.enterprise-filter-actions',
  '.enterprise-tab-action-bar',
  '.enterprise-tab-action-primary',
]) {
  if (!source.globals.includes(requiredToken)) {
    violations.push(`globals.css must include "${requiredToken}".`);
  }
}

if (!source.jobsBoard.includes('ENTERPRISE_TAB_ACTION_BAR_CLASS_NAME')) {
  violations.push('jobs-management-board.tsx must use the shared tab action bar class.');
}

if (!source.jobsBoard.includes('ENTERPRISE_TAB_ACTION_PRIMARY_CLASS_NAME')) {
  violations.push('jobs-management-board.tsx must use the shared primary tab action button class.');
}

if (source.jobsBoard.includes('extra={(')) {
  violations.push('jobs-management-board.tsx must not keep the publish button in Card extra after tab-row alignment.');
}

for (const [name, content] of [
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  if (!content.includes('ENTERPRISE_FILTER_FORM_CLASS_NAME')) {
    violations.push(`${name} must use ENTERPRISE_FILTER_FORM_CLASS_NAME.`);
  }
  if (!content.includes('ENTERPRISE_FILTER_GRID_CLASS_NAME')) {
    violations.push(`${name} must use ENTERPRISE_FILTER_GRID_CLASS_NAME.`);
  }
  if (!content.includes('ENTERPRISE_FILTER_ACTIONS_CLASS_NAME')) {
    violations.push(`${name} must use ENTERPRISE_FILTER_ACTIONS_CLASS_NAME.`);
  }
}

for (const requiredToken of [
  "[ApplicationStatus.Submitted]: { label: applicationStatusMeta[ApplicationStatus.Submitted].label, color: '#8c8c8c' }",
  "[ApplicationStatus.Viewed]: { label: applicationStatusMeta[ApplicationStatus.Viewed].label, color: '#1677ff' }",
  "[ApplicationStatus.SuitablePendingInvite]: { label: applicationStatusMeta[ApplicationStatus.SuitablePendingInvite].label, color: '#389e0d' }",
  "[ApplicationStatus.NotSuitable]: { label: applicationStatusMeta[ApplicationStatus.NotSuitable].label, color: '#cf1322' }",
]) {
  if (!source.deliveryPolicy.includes(requiredToken)) {
    violations.push(`delivery-policy.ts must include status color mapping "${requiredToken}".`);
  }
}

if (!source.applicationsConfig.includes('<Button\n                type="link"\n                danger')) {
  violations.push('applications-management-board.config.tsx must render the list-level 不合适 action as a danger link button.');
}

if (!source.applicationsConfig.includes('<Button\n            danger')) {
  violations.push('applications-management-board.config.tsx must render the drawer-level 标记不合适 action as a danger button.');
}

if (violations.length > 0) {
  console.error('Enterprise responsive filter/job status guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise responsive filter/job status guard passed.');
