import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  navigation: 'src/features/navigation/enterprise-navigation.ts',
  shell: 'src/features/enterprise-shell/enterprise-shell.tsx',
  globalsCss: 'src/app/globals.css',
  dashboard: 'src/features/enterprise-pages/dashboard-workbench-board.tsx',
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  jobsAdapter: 'src/features/enterprise-pages/jobs/job-management-adapter.ts',
  jobsApiClient: 'src/features/enterprise-pages/jobs/job-api-client.ts',
  jobsTypecheck: 'src/features/enterprise-pages/jobs-management-board.typecheck.ts',
  publishPage: 'src/features/enterprise-pages/jobs/job-publish-page.tsx',
  publishDialogs: 'src/features/enterprise-pages/jobs-management-board.dialogs.tsx',
  addressPicker: 'src/features/enterprise-pages/jobs/job-address-picker.tsx',
  salaryRange: 'src/features/enterprise-pages/jobs/job-salary-range-fields.tsx',
  addressDialogs: 'src/features/enterprise-pages/jobs-management-board.addresses.tsx',
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  applicationActionRow: 'src/features/enterprise-pages/applications/application-action-row.tsx',
  deliveryAdapter: 'src/features/enterprise-pages/applications/delivery-management-adapter.ts',
  deliveryApiClient: 'src/features/enterprise-pages/applications/delivery-api-client.ts',
  interviewsBoard: 'src/features/enterprise-pages/interviews-management-board.tsx',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  interviewAdapter: 'src/features/enterprise-pages/interviews/interview-management-adapter.ts',
  interviewApiClient: 'src/features/enterprise-pages/interviews/interview-api-client.ts',
  companyBoard: 'src/features/enterprise-pages/company-profile-board.tsx',
  companyAdapter: 'src/features/enterprise-pages/company/company-onboarding-adapter.ts',
  companyApiClient: 'src/features/enterprise-pages/company/company-onboarding-api-adapter.ts',
  companyAuditFlags: 'src/features/enterprise-pages/company/company-onboarding-audit-flags.ts',
  accountsBoard: 'src/features/enterprise-pages/accounts-management-board.tsx',
  rolesBoard: 'src/features/enterprise-pages/roles-management-board.tsx',
  resumeJobsGuard: 'scripts/verify-resume-jobs-acceptance.mjs',
  companyJobGuard: 'scripts/verify-company-job-publish-final.mjs',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const requiredToken of [
  '工作台',
  '企业资料',
  '公司认证',
  '职位管理',
  '职位列表',
  '收到的简历',
  '面试管理',
  '面试邀请',
  '账号管理',
  '账号列表',
  '角色列表',
  'buildEnterpriseBreadcrumbItems',
  'parentHref',
]) {
  if (!source.navigation.includes(requiredToken)) {
    violations.push(`enterprise-navigation.ts must keep final navigation/breadcrumb token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  '<Link href={item.href}>{item.label}</Link>',
  'aria-current="page"',
  '<Breadcrumb',
]) {
  if (!source.shell.includes(requiredToken)) {
    violations.push(`enterprise-shell.tsx must keep clickable breadcrumb token "${requiredToken}".`);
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

for (const [name, content, endToken] of [
  ['jobs-management-board.config.tsx', source.jobsConfig, 'export function renderJobsTableEmpty'],
  ['applications-management-board.config.tsx', source.applicationsConfig, 'export function renderApplicationsTableEmpty'],
  ['interviews-management-board.config.tsx', source.interviewsConfig, 'export function renderInterviewTableEmpty'],
  ['accounts-management-board.tsx', source.accountsBoard, 'export function AccountsManagementBoard'],
  ['roles-management-board.tsx', source.rolesBoard, 'export function RolesManagementBoard'],
]) {
  if (!content.includes("fixed: 'right'")) {
    violations.push(`${name} must keep operation column fixed to the right.`);
  }

  const actionColumn = content.slice(content.indexOf("key: 'actions'"), content.indexOf(endToken));
  if (actionColumn.includes('icon={<')) {
    violations.push(`${name} must keep table operation buttons text-only.`);
  }
}

for (const requiredToken of [
  'enterprise-job-action-row',
  'enterprise-delivery-action-row',
  'enterprise-interview-action-row',
  'enterprise-settings-action-row',
  '.enterprise-settings-action-row .ant-btn-dangerous:not(:disabled)',
  '.enterprise-delivery-action-row .ant-btn-dangerous:not(:disabled)',
]) {
  if (!source.globalsCss.includes(requiredToken)) {
    violations.push(`globals.css must keep final action-row style "${requiredToken}".`);
  }
}

if (
  !`${source.accountsBoard}\n${source.rolesBoard}`.includes('danger')
  || !`${source.accountsBoard}\n${source.rolesBoard}`.includes('停用')
  || !`${source.accountsBoard}\n${source.rolesBoard}`.includes('resolveEnterpriseSettingsActionPermission')
) {
  violations.push('account/role settings tables must keep 停用 as a danger link button.');
}

const applicationsActionColumn = source.applicationsConfig.slice(
  source.applicationsConfig.indexOf("key: 'actions'"),
  source.applicationsConfig.indexOf('export function renderApplicationsTableEmpty'),
);
if (!applicationsActionColumn.includes('ApplicationActionRow')) {
  violations.push('applications table must use ApplicationActionRow for application actions.');
}

for (const requiredToken of [
  'danger={action.danger}',
  "markNotSuitableList: '不合适'",
  "markNotSuitableDetail: '标记不合适'",
]) {
  if (!source.applicationActionRow.includes(requiredToken)) {
    violations.push(`application-action-row.tsx must keep 不合适 danger action token "${requiredToken}".`);
  }
}

if (!source.jobsConfig.includes('danger') || !source.jobsConfig.includes('删除')) {
  violations.push('jobs table must keep 删除 as a danger action.');
}

for (const requiredToken of [
  'return listEnterpriseJobsFromApi(query, sessionContext);',
  'return getEnterpriseJobFromApi(jobId, sessionContext);',
]) {
  if (!source.jobsAdapter.includes(requiredToken)) {
    violations.push(`job-management-adapter.ts must delegate to the real API "${requiredToken}".`);
  }
}

if (source.jobsAdapter.includes('mockJobs') || source.jobsAdapter.includes('listMockEnterpriseJobs')) {
  violations.push('job-management-adapter.ts must not retain runtime mock jobs.');
}

for (const forbiddenToken of [
  'shouldFallbackToMockJobs',
  'isLocalDevelopmentJobFallbackEnabled',
  "process.env.NODE_ENV !== 'production'",
  '!process.env.NEXT_PUBLIC_API_BASE_URL',
  '!process.env.NEXT_PUBLIC_NUANYI_API_BASE_URL',
]) {
  if (source.jobsAdapter.includes(forbiddenToken)) {
    violations.push(`job-management-adapter.ts must not restore legacy API failure fallback "${forbiddenToken}".`);
  }
}

for (const requiredToken of [
  'requestEnterpriseApiDataWithError<T>',
  "fallbackMessage: '职位操作暂不可用，请稍后重试。'",
]) {
  if (!source.jobsApiClient.includes(requiredToken)) {
    violations.push(`job-api-client.ts must surface failed API responses "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'Enterprise jobs must not swallow real API system errors',
  'Enterprise jobs must not swallow real API 5xx errors',
]) {
  if (!source.jobsTypecheck.includes(requiredToken)) {
    violations.push(`jobs-management-board.typecheck.ts must keep API error assertion "${requiredToken}".`);
  }
}

for (const [name, content] of [
  ['delivery-management-adapter.ts', source.deliveryAdapter],
  ['interview-management-adapter.ts', source.interviewAdapter],
  ['company-onboarding-adapter.ts', source.companyAdapter],
]) {
  if (content.includes('catch') && content.includes('mock')) {
    violations.push(`${name} must not silently fallback to mock after API errors.`);
  }
}

for (const [name, content] of [
  ['delivery-api-client.ts', source.deliveryApiClient],
  ['interview-api-client.ts', source.interviewApiClient],
  ['job-api-client.ts', source.jobsApiClient],
  ['company-onboarding-api-adapter.ts', source.companyApiClient],
]) {
  const ownsResponseBoundary = content.includes('if (!response.ok)');
  const usesSharedResponseBoundary = content.includes('requestEnterpriseApiDataWithError')
    || content.includes('requestEnterpriseApi');
  if (!ownsResponseBoundary && !usesSharedResponseBoundary) {
    violations.push(`${name} must own or reuse the non-2xx response boundary.`);
  }
  if (!content.includes('throw new Error')) {
    violations.push(`${name} must preserve explicit API error throws.`);
  }
}

for (const requiredToken of [
  'messageApi.warning(enterpriseJobCertificationRequiredMessage)',
  'router.push(ENTERPRISE_JOB_CREATE_ROUTE)',
  'disabled={!apiReady || certificationGateLoading || Boolean(runningActionKey)}',
  'resolveEnterpriseJobCertificationGate',
]) {
  if (!source.jobsBoard.includes(requiredToken)) {
    violations.push(`jobs-management-board.tsx must keep publish entry smoke token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'if (certificationGateLoading || !canManageJobs)',
  'setCanManageJobs(false)',
  'messageApi.warning(enterpriseJobCertificationRequiredMessage)',
]) {
  if (!source.jobsBoard.includes(requiredToken)) {
    violations.push(`jobs-management-board.tsx must keep publish entry certification interception token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'JobAddressPickerDialogs',
  'title={enterpriseJobCertificationRequiredMessage}',
  'resolveEnterpriseJobCertificationGate',
  'salaryRange: undefined',
  "{ name: ['salaryRange', 'months'], errors: [] }",
]) {
  if (!source.publishPage.includes(requiredToken) && !source.publishDialogs.includes(requiredToken)) {
    violations.push(`publish page smoke must keep "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'if (certificationGateLoading || !canManageJobs)',
  'messageApi.warning(enterpriseJobCertificationRequiredMessage)',
  'await saveEnterpriseJobDraft',
  'await submitEnterpriseJobForReview',
]) {
  if (!source.publishPage.includes(requiredToken)) {
    violations.push(`job-publish-page.tsx must keep direct publish/save/submit certification guard token "${requiredToken}".`);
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
    violations.push(`address dialogs must keep smoke token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'prepareEnterpriseDeliveryAction',
  'setRunningActionKey(actionKey)',
  'getEnterpriseDelivery(record.deliveryId, sessionContext)',
]) {
  if (!source.applicationsBoard.includes(requiredToken)) {
    violations.push(`applications-management-board.tsx must keep resume action smoke token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'executeEnterpriseInterviewAction',
  'setRunningActionKey(actionStateKey)',
  'refreshInterviewsAndDetail',
]) {
  if (!source.interviewsBoard.includes(requiredToken)) {
    violations.push(`interviews-management-board.tsx must keep interview action smoke token "${requiredToken}".`);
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
      violations.push(`${name} must not expose forbidden final smoke token "${forbiddenToken}".`);
    }
  }
}

if (violations.length > 0) {
  console.error('Enterprise final acceptance smoke guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise final acceptance smoke guard passed.');
