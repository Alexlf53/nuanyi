import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  globals: 'src/app/globals.css',
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  applicationActionRow: 'src/features/enterprise-pages/applications/application-action-row.tsx',
  deliveryPolicy: 'src/features/enterprise-pages/applications/delivery-policy.ts',
  interviewsBoard: 'src/features/enterprise-pages/interviews-management-board.tsx',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  jobsAdapter: 'src/features/enterprise-pages/jobs/job-management-adapter.ts',
  jobsApiClient: 'src/features/enterprise-pages/jobs/job-api-client.ts',
  jobsTypecheck: 'src/features/enterprise-pages/jobs-management-board.typecheck.ts',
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
  "[ApplicationStatus.Submitted]: { label: applicationStatusMeta[ApplicationStatus.Submitted].label, color: '#8c8c8c' }",
  "[ApplicationStatus.Viewed]: { label: applicationStatusMeta[ApplicationStatus.Viewed].label, color: '#1677ff' }",
  "[ApplicationStatus.SuitablePendingInvite]: { label: applicationStatusMeta[ApplicationStatus.SuitablePendingInvite].label, color: '#389e0d' }",
  "[ApplicationStatus.NotSuitable]: { label: applicationStatusMeta[ApplicationStatus.NotSuitable].label, color: '#cf1322' }",
]) {
  if (!source.deliveryPolicy.includes(requiredToken)) {
    violations.push(`delivery-policy.ts must keep resume status color rule "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'fixed: \'right\'',
  'ApplicationActionRow',
  'buildApplicationActionRowItems',
  'isDeliveryActionBusy(input.runningActionKey, deliveryId, actionType)',
]) {
  if (!source.applicationsConfig.includes(requiredToken)) {
    violations.push(`applications-management-board.config.tsx must include "${requiredToken}".`);
  }
}

const applicationsActionColumn = source.applicationsConfig.slice(
  source.applicationsConfig.indexOf("key: 'actions'"),
  source.applicationsConfig.indexOf('export function renderApplicationsTableEmpty'),
);

if (applicationsActionColumn.includes('icon={<')) {
  violations.push('applications-management-board.config.tsx must keep resume table action buttons text-only.');
}

for (const requiredToken of [
  'enterprise-delivery-action-row',
  'enterprise-delivery-drawer-actions',
  'danger={action.danger}',
  'loading={action.loading}',
  "markNotSuitableList: '不合适'",
  "markNotSuitableDetail: '标记不合适'",
]) {
  if (!source.applicationActionRow.includes(requiredToken)) {
    violations.push(`application-action-row.tsx must keep "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'runningActionKey',
  'setRunningActionKey(actionKey)',
  'setRunningActionKey(undefined)',
]) {
  if (!source.applicationsBoard.includes(requiredToken)) {
    violations.push(`applications-management-board.tsx must include "${requiredToken}" for action freeze.`);
  }
}

for (const [name, content] of [
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
]) {
  for (const forbiddenToken of [
    'pending_assignment',
    'pending_follow',
    'following',
    '待分配',
    '待跟进',
    '跟进中',
    '已完单',
    'no_show',
    '爽约',
    '已爽约',
  ]) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not expose forbidden status token "${forbiddenToken}".`);
    }
  }
}

for (const requiredToken of [
  "fixed: 'right'",
  'renderJobsTableEmpty',
  '暂无职位数据',
  'isJobActionBusy(input.runningActionKey, row.jobId)',
]) {
  if (!source.jobsConfig.includes(requiredToken)) {
    violations.push(`jobs acceptance surface must include "${requiredToken}".`);
  }
}

const jobsTableEmpty = source.jobsConfig.slice(
  source.jobsConfig.indexOf('export function renderJobsTableEmpty'),
  source.jobsConfig.indexOf('export function createJobColumns'),
);
if (jobsTableEmpty.includes('重新加载') || jobsTableEmpty.includes('发布第一个职位')) {
  violations.push('jobs list empty state must not expose unavailable action guidance.');
}

for (const requiredToken of [
  '请稍后重试',
  '职位列表暂不可用，请稍后重试',
  'ENTERPRISE_TAB_ACTION_BAR_CLASS_NAME',
  'ENTERPRISE_TAB_ACTION_PRIMARY_CLASS_NAME',
]) {
  if (!source.jobsBoard.includes(requiredToken)) {
    violations.push(`jobs acceptance surface must include "${requiredToken}".`);
  }
}

for (const requiredToken of ['return listEnterpriseJobsFromApi(query, sessionContext);']) {
  if (!source.jobsAdapter.includes(requiredToken)) {
    violations.push(`job-management-adapter.ts must delegate reads to the real API "${requiredToken}".`);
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
  'if (!response.ok) {',
  "throw await resolveEnterpriseApiError(response, '职位操作暂不可用，请稍后重试。');",
]) {
  if (!source.jobsApiClient.includes(requiredToken)) {
    violations.push(`job-api-client.ts must surface failed API responses "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'must not swallow real API system errors',
  'must not swallow real API 5xx errors',
]) {
  if (!source.jobsTypecheck.includes(requiredToken)) {
    violations.push(`jobs-management-board.typecheck.ts must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'grid-template-columns: repeat(3, minmax(0, 1fr));',
  'grid-template-columns: repeat(2, minmax(0, 1fr));',
  'grid-template-columns: 1fr;',
  '.enterprise-filter-actions {\n  min-width: 0;\n  grid-column: -2 / -1;\n  align-self: end;\n}',
]) {
  if (!source.globals.includes(requiredToken)) {
    violations.push(`globals.css must keep responsive filter rule "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'EnterpriseSearchCard',
  'ENTERPRISE_FILTER_ACTIONS_CLASS_NAME',
]) {
  for (const [name, content] of [
    ['jobs-management-board.config.tsx', source.jobsConfig],
    ['applications-management-board.config.tsx', source.applicationsConfig],
    ['interviews-management-board.config.tsx', source.interviewsConfig],
  ]) {
    if (!content.includes(requiredToken)) {
      violations.push(`${name} must use shared filter token "${requiredToken}".`);
    }
  }
}

for (const requiredToken of [
  'ENTERPRISE_FILTER_FORM_CLASS_NAME',
  'ENTERPRISE_FILTER_GRID_CLASS_NAME',
]) {
  if (!source.searchCard.includes(requiredToken)) {
    violations.push(`enterprise-search-card.tsx must keep shared filter shell token "${requiredToken}".`);
  }
}

if (!source.filterLayout.includes("export const ENTERPRISE_TAB_ACTION_BAR_CLASS_NAME = 'enterprise-tab-action-bar'")) {
  violations.push('enterprise-filter-layout.ts must keep tab action bar token for publish button alignment.');
}

if (violations.length > 0) {
  console.error('Enterprise resume/jobs acceptance guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise resume/jobs acceptance guard passed.');
