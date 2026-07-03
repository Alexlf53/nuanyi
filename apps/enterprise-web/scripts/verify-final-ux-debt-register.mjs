import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();
const repoRoot = path.resolve(workspaceRoot, '../..');

const files = {
  packageJson: 'package.json',
  handoff: path.relative(workspaceRoot, path.join(repoRoot, 'docs/tasks/enterprise-web/task-handoff.md')),
  globals: 'src/app/globals.css',
  filterLayout: 'src/features/enterprise-pages/filters/enterprise-filter-layout.ts',
  searchCard: 'src/features/enterprise-pages/filters/enterprise-search-card.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  jobsAdapter: 'src/features/enterprise-pages/jobs/job-management-adapter.ts',
  interviewsBoard: 'src/features/enterprise-pages/interviews-management-board.tsx',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  publishPage: 'src/features/enterprise-pages/jobs/job-publish-page.tsx',
  companyBoard: 'src/features/enterprise-pages/company-profile-board.tsx',
  accountsBoard: 'src/features/enterprise-pages/accounts-management-board.tsx',
  rolesBoard: 'src/features/enterprise-pages/roles-management-board.tsx',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const requiredToken of [
  'ENTERPRISE-FINAL-UX-CR-01',
  'ENTERPRISE-COMPONENTIZATION-DEBT-REGISTER-01',
  'ENTERPRISE-SERVICE-SMOKE-FINAL-03',
  'SearchCard',
  'TabCount',
  'ActionRow',
  'ReviewDrawer',
  'AddressPicker',
  'SalaryRange',
  'jobs-management-board.config.tsx',
  'applications-management-board.config.tsx',
  'job-management-adapter.ts',
  'interviews-management-board.tsx',
]) {
  if (!source.handoff.includes(requiredToken)) {
    violations.push(`task-handoff.md must record final UX debt token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'verify-final-ux-debt-register.mjs',
  'verify-final-acceptance-smoke.mjs',
  'verify-disability-certification-readiness.mjs',
]) {
  if (!source.packageJson.includes(requiredToken)) {
    violations.push(`package.json lint must include final guard "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "export const ENTERPRISE_FILTER_FORM_CLASS_NAME = 'enterprise-filter-form'",
  "export const ENTERPRISE_FILTER_GRID_CLASS_NAME = 'enterprise-filter-grid'",
  "export const ENTERPRISE_FILTER_ACTIONS_CLASS_NAME = 'enterprise-filter-actions'",
]) {
  if (!source.filterLayout.includes(requiredToken)) {
    violations.push(`enterprise-filter-layout.ts must keep shared filter token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'grid-template-columns: repeat(3, minmax(0, 1fr));',
  'grid-template-columns: repeat(2, minmax(0, 1fr));',
  'grid-template-columns: 1fr;',
  'enterprise-job-action-row',
  'enterprise-delivery-action-row',
  'enterprise-interview-action-row',
  'enterprise-settings-action-row',
  'enterprise-tab-action-bar',
]) {
  if (!source.globals.includes(requiredToken)) {
    violations.push(`globals.css must keep final UX token "${requiredToken}".`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  if (!content.includes('EnterpriseSearchCard')) {
    violations.push(`${name} must keep using EnterpriseSearchCard for the shared enterprise filter layout.`);
  }
  if (content.includes('ENTERPRISE_FILTER_FORM_CLASS_NAME') || content.includes('ENTERPRISE_FILTER_GRID_CLASS_NAME')) {
    violations.push(`${name} must not re-own filter form/grid shell tokens after SearchCard adoption.`);
  }
}

for (const requiredToken of [
  'ENTERPRISE_FILTER_FORM_CLASS_NAME',
  'ENTERPRISE_FILTER_GRID_CLASS_NAME',
  '<Form<Values>',
]) {
  if (!source.searchCard.includes(requiredToken)) {
    violations.push(`enterprise-search-card.tsx must own shared search shell token "${requiredToken}".`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  if (!content.includes("fixed: 'right'")) {
    violations.push(`${name} must keep the table operation column fixed to the right.`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  const actionColumnStart = content.indexOf("key: 'actions'");
  const actionColumnEndToken = name.includes('jobs-management')
    ? 'return columns'
    : name.includes('applications-management')
      ? 'export function renderApplicationsTableEmpty'
      : name.includes('interviews-management')
        ? 'export function renderInterviewTableEmpty'
        : '];';
  const actionColumnEnd = content.indexOf(actionColumnEndToken, actionColumnStart);
  const actionColumn = actionColumnStart >= 0 && actionColumnEnd > actionColumnStart
    ? content.slice(actionColumnStart, actionColumnEnd)
    : '';

  if (actionColumn.includes('icon={<')) {
    violations.push(`${name} must not reintroduce icons in table action buttons.`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['jobs/job-management-adapter.ts', source.jobsAdapter],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['jobs/job-publish-page.tsx', source.publishPage],
]) {
  const lineCount = content.split('\n').length;
  if (lineCount > 700) {
    violations.push(`${name} is above the final UX debt threshold (${lineCount} lines); register/split before adding more UI logic.`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['company-profile-board.tsx', source.companyBoard],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  if (content.includes('fetch(') || content.includes('XMLHttpRequest')) {
    violations.push(`${name} must not directly request APIs.`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise final UX debt register guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise final UX debt register guard passed.');
