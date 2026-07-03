import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();
const srcRoot = path.join(workspaceRoot, 'src');

const files = {
  packageJson: 'package.json',
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  jobPublishPage: 'src/features/enterprise-pages/jobs/job-publish-page.tsx',
  actionStateKey: 'src/features/enterprise-pages/action-state-key.ts',
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  applicationActionRow: 'src/features/enterprise-pages/applications/application-action-row.tsx',
  deliveryActions: 'src/features/enterprise-pages/applications/delivery-actions.ts',
  interviewsBoard: 'src/features/enterprise-pages/interviews-management-board.tsx',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  interviewActionRow: 'src/features/enterprise-pages/interviews/interview-action-row.tsx',
  interviewActions: 'src/features/enterprise-pages/interviews/interview-actions.ts',
  companyBoard: 'src/features/enterprise-pages/company-profile-board.tsx',
  companyFlow: 'src/features/enterprise-pages/company/use-company-onboarding-flow.ts',
  accountsBoard: 'src/features/enterprise-pages/accounts-management-board.tsx',
  rolesBoard: 'src/features/enterprise-pages/roles-management-board.tsx',
  jobAddressPicker: 'src/features/enterprise-pages/jobs/job-address-picker.tsx',
  salaryRangeFields: 'src/features/enterprise-pages/jobs/job-salary-range-fields.tsx',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

function walkFiles(dir, predicate, output = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      walkFiles(fullPath, predicate, output);
      continue;
    }
    if (predicate(fullPath)) {
      output.push(fullPath);
    }
  }
  return output;
}

function collectQuotedChineseCopy(content) {
  return [...content.matchAll(/(['"`])((?:\\.|(?!\1)[\s\S])*[\u4e00-\u9fff][\s\S]*?)\1/g)]
    .map((match) => match[2]);
}

if (!source.packageJson.includes('verify-code-optimization-closeout.mjs')) {
  violations.push('package.json lint must include verify-code-optimization-closeout.mjs.');
}

if (!source.companyBoard.includes("from './company/use-company-onboarding-flow'")) {
  violations.push('company-profile-board.tsx must import the neutral company onboarding flow facade.');
}

if (fs.existsSync(path.join(workspaceRoot, 'src/features/enterprise-pages/company/use-company-onboarding-mock-flow.ts'))) {
  violations.push('company onboarding flow facade filename must not include mock after naming closeout.');
}

for (const requiredToken of [
  'buildEnterpriseActionStateKey',
  'isEnterpriseActionStateRunning',
  'runningActionKey.startsWith(`${recordId}:`)',
]) {
  if (!source.actionStateKey.includes(requiredToken)) {
    violations.push(`action-state-key.ts must keep shared action helper token "${requiredToken}".`);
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
    violations.push(`${name} must keep API requests behind adapters/facades.`);
  }
  if (name !== 'company-profile-board.tsx' && content.includes('from \'./') && /mock|api-client|mapper/.test(content)) {
    violations.push(`${name} must not import mock/api-client/mapper modules directly; use page adapters/config.`);
  }
  for (const forbiddenPattern of [
    /session\.account\.role\s*[!=]=/,
    /session\.role\s*[!=]=/,
    /user\.role\s*[!=]=/,
    /role\s*===\s*['"`](hr|admin|管理员|HR)['"`]/i,
    /role\s*!==\s*['"`](hr|admin|管理员|HR)['"`]/i,
    /permissionCode\s*[!=]=/,
  ]) {
    if (forbiddenPattern.test(content)) {
      violations.push(`${name} must not scatter role/permission checks in pages; use shared guards/helpers.`);
    }
  }
}

if (!source.jobsBoard.includes('messageApi.warning(enterpriseJobCertificationRequiredMessage)')) {
  violations.push('jobs-management-board.tsx must keep publish entry certification copy "请先完成企业认证".');
}

if (!source.jobPublishPage.includes('title={enterpriseJobCertificationRequiredMessage}')) {
  violations.push('job-publish-page.tsx must keep direct publish certification copy "请先完成企业认证".');
}

for (const [name, content] of [
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
]) {
  if (!content.includes('resolveEnterpriseJobCertificationGate')) {
    violations.push(`${name} must keep job publish gate sourced from company onboarding adapter.`);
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
    violations.push(`${name} must keep shared EnterpriseSearchCard adoption.`);
  }
  if (!content.includes("fixed: 'right'")) {
    violations.push(`${name} must keep stable fixed action columns.`);
  }
}

for (const [name, content, endMarker] of [
  ['jobs-management-board.config.tsx', source.jobsConfig, '\n  ];\n}'],
  ['applications-management-board.config.tsx', source.applicationsConfig, '\n  ];\n}'],
  ['interviews-management-board.config.tsx', source.interviewsConfig, '\n  ];\n}'],
  ['application-action-row.tsx', source.applicationActionRow, undefined],
  ['interview-action-row.tsx', source.interviewActionRow, undefined],
  ['accounts-management-board.tsx', source.accountsBoard, '\n];'],
  ['roles-management-board.tsx', source.rolesBoard, '\n];'],
]) {
  const actionColumnStart = content.indexOf("key: 'actions'");
  const actionColumnEnd = actionColumnStart >= 0 && endMarker
    ? content.indexOf(endMarker, actionColumnStart + 1)
    : -1;
  const actionColumn = actionColumnStart >= 0
    ? content.slice(actionColumnStart, actionColumnEnd > actionColumnStart ? actionColumnEnd : content.length)
    : content;
  if (actionColumn.includes('icon={<')) {
    violations.push(`${name} must keep action buttons text-only.`);
  }
}

for (const [name, content] of [
  ['delivery-actions.ts', source.deliveryActions],
  ['interview-actions.ts', source.interviewActions],
]) {
  if (!content.includes('actionExecuted: false')) {
    violations.push(`${name} must keep action-disabled paths from reporting pseudo-success.`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['interview-action-row.tsx', source.interviewActionRow],
]) {
  if (!content.includes('buildEnterpriseActionStateKey')) {
    violations.push(`${name} must use shared enterprise action state key helper.`);
  }
}

for (const [name, content] of [
  ['jobs-management-board.config.tsx', source.jobsConfig],
  ['applications-management-board.config.tsx', source.applicationsConfig],
]) {
  if (!content.includes('isEnterpriseActionStateRunning')) {
    violations.push(`${name} must use shared enterprise action running helper.`);
  }
}

for (const requiredToken of [
  'markNotSuitable',
  'danger: true',
  'enterprise-delivery-action-row',
]) {
  if (!source.applicationActionRow.includes(requiredToken)) {
    violations.push(`application-action-row.tsx must keep application action token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'danger',
  'enterprise-interview-action-row',
  'runningActionKey',
]) {
  if (!source.interviewActionRow.includes(requiredToken)) {
    violations.push(`interview-action-row.tsx must keep interview action token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'JobAddressSelectorModal',
  'JobAddressCreateModal',
]) {
  if (!source.jobAddressPicker.includes(requiredToken)) {
    violations.push(`job-address-picker.tsx must keep address picker shell "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'disabled={input.salaryNegotiable}',
  "name={['salaryRange', 'months']}",
]) {
  if (!source.salaryRangeFields.includes(requiredToken)) {
    violations.push(`job-salary-range-fields.tsx must keep salary range token "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  'ContinueProcessing',
  'continue_processing',
  '继续处理中',
  'no_show',
  '爽约',
  '已爽约',
  'risk_review',
]) {
  for (const [name, content] of [
    ['jobs-management-board.tsx', source.jobsBoard],
    ['job-publish-page.tsx', source.jobPublishPage],
    ['applications-management-board.tsx', source.applicationsBoard],
    ['applications-management-board.config.tsx', source.applicationsConfig],
    ['interviews-management-board.tsx', source.interviewsBoard],
    ['interviews-management-board.config.tsx', source.interviewsConfig],
    ['company-profile-board.tsx', source.companyBoard],
  ]) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not expose obsolete status token "${forbiddenToken}".`);
    }
  }
}

for (const [name, content] of [
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.jobPublishPage],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['application-action-row.tsx', source.applicationActionRow],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
  ['interview-action-row.tsx', source.interviewActionRow],
  ['use-company-onboarding-flow.ts', source.companyFlow],
  ['company-profile-board.tsx', source.companyBoard],
  ['accounts-management-board.tsx', source.accountsBoard],
  ['roles-management-board.tsx', source.rolesBoard],
]) {
  const copies = collectQuotedChineseCopy(content);
  for (const token of ['API', '接口', 'DTO', 'mock', 'fallback', 'env', '字段缺口']) {
    if (copies.some((copy) => copy.includes(token))) {
      violations.push(`${name} must not expose engineering token "${token}" in user-visible copy.`);
    }
  }
}

const runtimeFiles = walkFiles(srcRoot, (fullPath) => {
  if (!/\.(ts|tsx|css)$/.test(fullPath)) {
    return false;
  }
  return !fullPath.includes(`${path.sep}__tests__${path.sep}`)
    && !fullPath.endsWith('.typecheck.ts');
});

for (const fullPath of runtimeFiles) {
  const relativePath = path.relative(workspaceRoot, fullPath);
  const content = fs.readFileSync(fullPath, 'utf8');
  if (/\/\/.*[\u4e00-\u9fff]|\/\*[\s\S]*?[\u4e00-\u9fff][\s\S]*?\*\//.test(content)) {
    violations.push(`${relativePath} must not keep Chinese implementation comments.`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise code optimization closeout violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise code optimization closeout guard passed.');
