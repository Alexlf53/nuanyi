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
  navigation: 'src/features/navigation/enterprise-navigation.ts',
  shell: 'src/features/enterprise-shell/enterprise-shell.tsx',
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  jobsAdapter: 'src/features/enterprise-pages/jobs/job-management-adapter.ts',
  jobsTypecheck: 'src/features/enterprise-pages/jobs-management-board.typecheck.ts',
  publishPage: 'src/features/enterprise-pages/jobs/job-publish-page.tsx',
  publishDialogs: 'src/features/enterprise-pages/jobs-management-board.dialogs.tsx',
  addressPicker: 'src/features/enterprise-pages/jobs/job-address-picker.tsx',
  salaryRange: 'src/features/enterprise-pages/jobs/job-salary-range-fields.tsx',
  addressDialogs: 'src/features/enterprise-pages/jobs-management-board.addresses.tsx',
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  deliveryActions: 'src/features/enterprise-pages/applications/delivery-actions.ts',
  deliveryPolicy: 'src/features/enterprise-pages/applications/delivery-policy.ts',
  interviewsBoard: 'src/features/enterprise-pages/interviews-management-board.tsx',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  interviewActions: 'src/features/enterprise-pages/interviews/interview-actions.ts',
  companyBoard: 'src/features/enterprise-pages/company-profile-board.tsx',
  companyAuditFlags: 'src/features/enterprise-pages/company/company-onboarding-audit-flags.ts',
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
  'ENTERPRISE-FINAL-HEALTH-GATE-01',
  'ENTERPRISE-SERVICE-SMOKE-FINAL-04',
  'ENTERPRISE-NEXT-SPLIT-PLAN-01',
  'SearchCard',
  'AddressPicker',
  'SalaryRange',
  'ApplicationActionRow',
  'InterviewStatusPanel',
]) {
  if (!source.handoff.includes(requiredToken)) {
    violations.push(`task-handoff.md must record final health gate token "${requiredToken}".`);
  }
}

if (!source.packageJson.includes('verify-final-health-gate.mjs')) {
  violations.push('package.json lint must include verify-final-health-gate.mjs.');
}

for (const requiredToken of [
  '职位管理',
  '职位列表',
  '收到的简历',
  '面试管理',
  '面试邀请',
  '企业资料',
  '企业认证',
  '账号与管理',
  '账号列表',
  '角色列表',
  'buildEnterpriseBreadcrumbItems',
]) {
  if (!source.navigation.includes(requiredToken)) {
    violations.push(`enterprise-navigation.ts must keep final navigation token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  '<Link href={item.href}>{item.label}</Link>',
  'aria-current="page"',
]) {
  if (!source.shell.includes(requiredToken)) {
    violations.push(`enterprise-shell.tsx must keep clickable breadcrumb token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "export const ENTERPRISE_FILTER_GRID_CLASS_NAME = 'enterprise-filter-grid'",
  "export const ENTERPRISE_FILTER_ACTIONS_CLASS_NAME = 'enterprise-filter-actions'",
  "export const ENTERPRISE_TAB_ACTION_BAR_CLASS_NAME = 'enterprise-tab-action-bar'",
]) {
  if (!source.filterLayout.includes(requiredToken)) {
    violations.push(`enterprise-filter-layout.ts must keep shared layout token "${requiredToken}".`);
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
  '.enterprise-settings-action-row .ant-btn-dangerous:not(:disabled)',
  '.enterprise-delivery-action-row .ant-btn-dangerous:not(:disabled)',
]) {
  if (!source.globals.includes(requiredToken)) {
    violations.push(`globals.css must keep final health UX token "${requiredToken}".`);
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
    violations.push(`${name} must keep EnterpriseSearchCard for shared responsive filter layout.`);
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

for (const [name, content, endToken] of [
  ['jobs-management-board.config.tsx', source.jobsConfig, 'return columns'],
  ['applications-management-board.config.tsx', source.applicationsConfig, 'export function renderApplicationsTableEmpty'],
  ['interviews-management-board.config.tsx', source.interviewsConfig, 'export function renderInterviewTableEmpty'],
  ['accounts-management-board.tsx', source.accountsBoard, 'export function AccountsManagementBoard'],
  ['roles-management-board.tsx', source.rolesBoard, 'export function RolesManagementBoard'],
]) {
  if (!content.includes("fixed: 'right'")) {
    violations.push(`${name} must keep action column fixed to the right.`);
  }

  const actionColumnStart = content.indexOf("key: 'actions'");
  const actionColumnEnd = content.indexOf(endToken, actionColumnStart);
  const actionColumn = actionColumnStart >= 0 && actionColumnEnd > actionColumnStart
    ? content.slice(actionColumnStart, actionColumnEnd)
    : '';
  if (actionColumn.includes('icon={<')) {
    violations.push(`${name} must keep table action buttons text-only.`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.tsx', source.jobsBoard],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['company-profile-board.tsx', source.companyBoard],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  if (content.includes('fetch(') || content.includes('XMLHttpRequest')) {
    violations.push(`${name} must not directly request APIs.`);
  }
}

for (const requiredToken of [
  'messageApi.warning(enterpriseJobCertificationRequiredMessage)',
  'router.push(ENTERPRISE_JOB_CREATE_ROUTE)',
  'disabled={!apiReady || certificationGateLoading || Boolean(runningActionKey)}',
  'resolveEnterpriseJobCertificationGate',
]) {
  if (!source.jobsBoard.includes(requiredToken)) {
    violations.push(`jobs-management-board.tsx must keep certification/publish guard "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'title={enterpriseJobCertificationRequiredMessage}',
  '<Link href="/company">去企业认证</Link>',
  'JobAddressPickerDialogs',
  'resolveEnterpriseJobCertificationGate',
  'certificationGateLoading',
  "{ name: ['salaryRange', 'months'], errors: [] }",
]) {
  if (!source.publishPage.includes(requiredToken) && !source.publishDialogs.includes(requiredToken)) {
    violations.push(`job publish flow must keep final token "${requiredToken}".`);
  }
}

if (!source.addressPicker.includes('JobAddressSelectorModal') || !source.addressPicker.includes('JobAddressCreateModal')) {
  violations.push('job-address-picker.tsx must keep selector/create address modal composition.');
}

if (!source.salaryRange.includes('disabled={input.salaryNegotiable}')) {
  violations.push('job-salary-range-fields.tsx must keep negotiable salary disabled behavior.');
}

for (const requiredToken of [
  '<Radio',
  '使用',
  '新增地址',
  '保存并使用',
]) {
  if (!source.addressDialogs.includes(requiredToken)) {
    violations.push(`address picker must keep final token "${requiredToken}".`);
  }
}

if (source.publishDialogs.includes('label="薪水月数"') || source.salaryRange.includes('label="薪水月数"')) {
  violations.push('salary months must not return as a standalone label.');
}

for (const requiredToken of [
  'label="薪资范围"',
  'name={[\'salaryRange\', \'months\']}',
  'label: `${value}薪`',
  '请选择薪资薪数',
]) {
  if (!source.salaryRange.includes(requiredToken)) {
    violations.push(`salary range UI must keep final token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function shouldFallbackToMockJobs',
  'isLocalDevelopmentJobFallbackEnabled()',
  "process.env.NODE_ENV !== 'production'",
  '!process.env.NEXT_PUBLIC_API_BASE_URL',
  '!process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL',
]) {
  if (!source.jobsAdapter.includes(requiredToken)) {
    violations.push(`job-management-adapter.ts must keep dev fallback boundary "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  "message.includes('系统错误')",
  '职位接口请求失败：5\\\\d\\\\d',
]) {
  if (source.jobsAdapter.includes(forbiddenToken)) {
    violations.push(`job-management-adapter.ts must not swallow real API error token "${forbiddenToken}".`);
  }
}

for (const requiredToken of [
  'must not swallow real API system errors',
  'must not swallow real API 5xx errors',
]) {
  if (!source.jobsTypecheck.includes(requiredToken)) {
    violations.push(`jobs-management-board.typecheck.ts must keep fallback assertion "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'actionExecuted: false',
  'deliveryActionPrepareOnlyMessageMap',
  'deliveryActionRuntimeUnavailableMessageMap',
]) {
  if (!source.deliveryActions.includes(requiredToken)) {
    violations.push(`delivery-actions.ts must keep no-pseudo-success token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'actionExecuted: false',
  'interviewActionPrepareOnlyMessageMap',
  'interviewActionRuntimeUnavailableMessageMap',
]) {
  if (!source.interviewActions.includes(requiredToken)) {
    violations.push(`interview-actions.ts must keep no-pseudo-success token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "[ApplicationStatus.Submitted]: { label: applicationStatusMeta[ApplicationStatus.Submitted].label, color: '#8c8c8c' }",
  "[ApplicationStatus.Viewed]: { label: applicationStatusMeta[ApplicationStatus.Viewed].label, color: '#1677ff' }",
  "[ApplicationStatus.SuitablePendingInvite]: { label: applicationStatusMeta[ApplicationStatus.SuitablePendingInvite].label, color: '#389e0d' }",
  "[ApplicationStatus.NotSuitable]: { label: applicationStatusMeta[ApplicationStatus.NotSuitable].label, color: '#cf1322' }",
]) {
  if (!source.deliveryPolicy.includes(requiredToken)) {
    violations.push(`delivery-policy.ts must keep resume status display rule "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'enableThirdPartyVerification: false',
  'CompanyAuthStatus.RiskReview',
  'CompanyAuthStatus.PlatformPending',
  '等待平台审核',
]) {
  if (!source.companyAuditFlags.includes(requiredToken)) {
    violations.push(`company-onboarding-audit-flags.ts must keep certification boundary "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  'ContinueProcessing',
  '继续处理中',
  'no_show',
  '爽约',
  '已爽约',
  'risk_review',
  '风控复核',
]) {
  for (const [name, content] of [
    ['jobs-management-board.tsx', source.jobsBoard],
    ['job-publish-page.tsx', source.publishPage],
    ['applications-management-board.tsx', source.applicationsBoard],
    ['applications-management-board.config.tsx', source.applicationsConfig],
    ['interviews-management-board.tsx', source.interviewsBoard],
    ['interviews-management-board.config.tsx', source.interviewsConfig],
    ['company-profile-board.tsx', source.companyBoard],
  ]) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not expose final forbidden token "${forbiddenToken}".`);
    }
  }
}

if (violations.length > 0) {
  console.error('Enterprise final health gate violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise final health gate passed.');
