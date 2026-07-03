import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();
const repoRoot = path.resolve(workspaceRoot, '../..');

const files = {
  packageJson: 'package.json',
  handoff: path.relative(workspaceRoot, path.join(repoRoot, 'docs/tasks/enterprise-web/task-handoff.md')),
  searchCard: 'src/features/enterprise-pages/filters/enterprise-search-card.tsx',
  filterLayout: 'src/features/enterprise-pages/filters/enterprise-filter-layout.ts',
  globals: 'src/app/globals.css',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  accountsBoard: 'src/features/enterprise-pages/accounts-management-board.tsx',
  rolesBoard: 'src/features/enterprise-pages/roles-management-board.tsx',
  companyBoard: 'src/features/enterprise-pages/company-profile-board.tsx',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const requiredToken of [
  'verify-search-card-adoption.mjs',
  'verify-responsive-filter-job-status.mjs',
  'verify-final-health-gate.mjs',
]) {
  if (!source.packageJson.includes(requiredToken)) {
    violations.push(`package.json lint must include search-card guard token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'ENTERPRISE-SEARCH-CARD-COMPONENT-01',
  'ENTERPRISE-SEARCH-CARD-ADOPTION-GUARD-01',
  'ENTERPRISE-SEARCH-CARD-HANDOFF-01',
  'EnterpriseSearchCard',
  '/jobs',
  '/applications',
  '/interviews',
  '/settings/accounts',
  '/settings/roles',
  '/company',
  'ApplicationActionRow',
  'AddressPicker',
  'SalaryRange',
]) {
  if (!source.handoff.includes(requiredToken)) {
    violations.push(`task-handoff.md must record search-card handoff token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'type EnterpriseSearchCardProps',
  '<Card>',
  '<Form<Values>',
  'layout="vertical"',
  'ENTERPRISE_FILTER_FORM_CLASS_NAME',
  'ENTERPRISE_FILTER_GRID_CLASS_NAME',
  'joinEnterpriseFilterClassNames',
]) {
  if (!source.searchCard.includes(requiredToken)) {
    violations.push(`enterprise-search-card.tsx must keep shared shell token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "export const ENTERPRISE_FILTER_FORM_CLASS_NAME = 'enterprise-filter-form'",
  "export const ENTERPRISE_FILTER_GRID_CLASS_NAME = 'enterprise-filter-grid'",
  "export const ENTERPRISE_FILTER_ITEM_CLASS_NAME = 'enterprise-filter-item'",
  "export const ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME = 'enterprise-filter-item-wide'",
  "export const ENTERPRISE_FILTER_ACTIONS_CLASS_NAME = 'enterprise-filter-actions'",
]) {
  if (!source.filterLayout.includes(requiredToken)) {
    violations.push(`enterprise-filter-layout.ts must keep layout token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'grid-template-columns: repeat(3, minmax(0, 1fr));',
  'grid-template-columns: repeat(2, minmax(0, 1fr));',
  'grid-template-columns: 1fr;',
  '.enterprise-filter-actions .ant-form-item-control-input-content {\n  display: flex;\n  justify-content: flex-end;\n}',
]) {
  if (!source.globals.includes(requiredToken)) {
    violations.push(`globals.css must keep responsive SearchCard layout "${requiredToken}".`);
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
    violations.push(`${name} must use EnterpriseSearchCard.`);
  }
  if (content.includes('ENTERPRISE_FILTER_FORM_CLASS_NAME') || content.includes('ENTERPRISE_FILTER_GRID_CLASS_NAME')) {
    violations.push(`${name} must not own SearchCard form/grid shell tokens.`);
  }
  if (!content.includes('ENTERPRISE_FILTER_ACTIONS_CLASS_NAME')) {
    violations.push(`${name} must keep the unified SearchCard action slot.`);
  }
  if (content.includes('gridTemplateColumns') || content.includes('style={{ width: 320') || content.includes('style={{ width: 360')) {
    violations.push(`${name} must not reintroduce page-local fixed filter widths.`);
  }
}

if (source.companyBoard.includes('ENTERPRISE_FILTER_FORM_CLASS_NAME') || source.companyBoard.includes('EnterpriseSearchCard')) {
  violations.push('company-profile-board.tsx currently has no search/filter region and must not force SearchCard onto certification forms.');
}

if (violations.length > 0) {
  console.error('Enterprise SearchCard adoption guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise SearchCard adoption guard passed.');
