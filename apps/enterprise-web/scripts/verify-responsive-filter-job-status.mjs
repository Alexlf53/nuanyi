import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  globals: 'src/app/globals.css',
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  applicationActionRow: 'src/features/enterprise-pages/applications/application-action-row.tsx',
  deliveryPolicy: 'src/features/enterprise-pages/applications/delivery-policy.ts',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  accountsBoard: 'src/features/enterprise-pages/accounts-management-board.tsx',
  rolesBoard: 'src/features/enterprise-pages/roles-management-board.tsx',
  filterLayout: 'src/features/enterprise-pages/filters/enterprise-filter-layout.ts',
  searchCard: 'src/features/enterprise-pages/filters/enterprise-search-card.tsx',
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
  '.enterprise-filter-item-wide',
  '.enterprise-filter-actions',
  '.enterprise-tab-action-bar',
  '.enterprise-tab-action-primary',
]) {
  if (!source.globals.includes(requiredToken)) {
    violations.push(`globals.css must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'grid-template-columns: repeat(3, minmax(0, 1fr));',
  'grid-template-columns: repeat(2, minmax(0, 1fr));',
  'grid-template-columns: 1fr;',
  '.enterprise-filter-item-wide {\n  min-width: 0;\n  grid-column: span 1;\n}',
  '.enterprise-filter-actions {\n  min-width: 0;\n  grid-column: -2 / -1;\n  align-self: end;\n}',
  '.enterprise-filter-actions .ant-form-item-control-input-content {\n  display: flex;\n  justify-content: flex-end;\n}',
  '.enterprise-filter-actions .ant-space,\n.enterprise-filter-actions .ant-space-compact {\n  flex-wrap: wrap;\n  justify-content: flex-end;\n}',
]) {
  if (!source.globals.includes(requiredToken)) {
    violations.push(`globals.css must preserve responsive filter layout token "${requiredToken}".`);
  }
}

const mediumBreakpointMatch = source.globals.match(/@media \(max-width: 991px\)\s*\{[\s\S]*?\.enterprise-filter-grid \{\s*grid-template-columns: repeat\(2, minmax\(0, 1fr\)\);\s*\}[\s\S]*?\.enterprise-filter-item,\s*\.enterprise-filter-item-wide,\s*\.enterprise-filter-actions \{\s*grid-column: span 1;\s*\}[\s\S]*?\.enterprise-filter-actions \.ant-form-item-control-input-content,\s*\.enterprise-filter-actions \.ant-space,\s*\.enterprise-filter-actions \.ant-space-compact \{\s*justify-content: flex-start;\s*\}/);

if (!mediumBreakpointMatch) {
  violations.push('globals.css must keep the <=991px filter grid at 2 columns with left-aligned action buttons.');
}

const mobileBreakpointMatch = source.globals.match(/@media \(max-width: 900px\)\s*\{[\s\S]*?\.enterprise-filter-grid \{\s*grid-template-columns: 1fr;\s*\}[\s\S]*?\.enterprise-filter-item,\s*\.enterprise-filter-item-wide,\s*\.enterprise-filter-actions \{\s*grid-column: span 1;\s*\}/);

if (!mobileBreakpointMatch) {
  violations.push('globals.css must keep the <=900px filter grid at a single column.');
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
]) {
  if (!content.includes('EnterpriseSearchCard')) {
    violations.push(`${name} must use EnterpriseSearchCard for the responsive filter shell.`);
  }
  if (content.includes('ENTERPRISE_FILTER_FORM_CLASS_NAME') || content.includes('ENTERPRISE_FILTER_GRID_CLASS_NAME')) {
    violations.push(`${name} must not re-own filter form/grid shell tokens after SearchCard adoption.`);
  }
  if (!content.includes('ENTERPRISE_FILTER_ACTIONS_CLASS_NAME')) {
    violations.push(`${name} must use ENTERPRISE_FILTER_ACTIONS_CLASS_NAME.`);
  }
  if (!content.includes('ENTERPRISE_FILTER_ITEM_CLASS_NAME')) {
    violations.push(`${name} must use ENTERPRISE_FILTER_ITEM_CLASS_NAME for equal-width filter controls.`);
  }
  if (content.includes('gridColumn:') || content.includes('span 2')) {
    violations.push(`${name} must not reintroduce page-local filter widths or wide grid spans.`);
  }
  if (!content.includes('<div className={ENTERPRISE_FILTER_ACTIONS_CLASS_NAME}>')) {
    violations.push(`${name} must keep query/reset buttons inside the shared filter action grid item.`);
  }
}

for (const requiredToken of [
  'EnterpriseSearchCard<RoleFilterValues>',
  'name="keyword" label="角色关键词"',
  'useEnterpriseListRequestSequence',
  'onChange: (page) => void loadRoles({ ...submittedQueryRef.current, page })',
]) {
  if (!source.rolesBoard.includes(requiredToken)) {
    violations.push(`roles-management-board.tsx must use server-backed role query token "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  'placeholder="全部状态"',
  "title: '状态'",
  'roleStatusColorMap',
  ' 个账号',
]) {
  if (source.rolesBoard.includes(forbiddenToken)) {
    violations.push(`roles-management-board.tsx must not render unsupported role list token "${forbiddenToken}".`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
]) {
  if (!content.includes('EnterpriseSearchCard')) {
    violations.push(`${name} must keep core business page filters inside EnterpriseSearchCard.`);
  }
}

for (const [name, content, minimumFilterItems] of [
  ['jobs-management-board.config.tsx', source.jobsConfig, 1],
  ['applications-management-board.config.tsx', source.applicationsConfig, 5],
  ['interviews-management-board.config.tsx', source.interviewsConfig, 3],
]) {
  const filterItemCount = (content.match(/ENTERPRISE_FILTER_ITEM_CLASS_NAME/g) ?? []).length;
  if (filterItemCount < minimumFilterItems) {
    violations.push(`${name} must keep every API-backed filter control in the shared filter grid.`);
  }
  if (!content.includes('joinEnterpriseFilterClassNames(ENTERPRISE_FILTER_ITEM_CLASS_NAME, ENTERPRISE_FILTER_ITEM_WIDE_CLASS_NAME)')) {
    violations.push(`${name} must keep keyword filters using the shared item token; wide token must not create a wider desktop column.`);
  }
}

for (const requiredToken of [
  'ENTERPRISE_FILTER_FORM_CLASS_NAME',
  'ENTERPRISE_FILTER_GRID_CLASS_NAME',
  '<Form<Values>',
  '<Card>',
]) {
  if (!source.searchCard.includes(requiredToken)) {
    violations.push(`enterprise-search-card.tsx must own shared search shell token "${requiredToken}".`);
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

if (!source.applicationsConfig.includes('ApplicationActionRow')) {
  violations.push('applications-management-board.config.tsx must render application actions through ApplicationActionRow.');
}

for (const requiredToken of [
  'danger={action.danger}',
  "markNotSuitableList: '不合适'",
  "markNotSuitableDetail: '标记不合适'",
]) {
  if (!source.applicationActionRow.includes(requiredToken)) {
    violations.push(`application-action-row.tsx must keep danger action token "${requiredToken}".`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise responsive filter/job status guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise responsive filter/job status guard passed.');
