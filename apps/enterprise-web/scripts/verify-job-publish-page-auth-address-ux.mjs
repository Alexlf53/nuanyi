import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsDialogs: 'src/features/enterprise-pages/jobs-management-board.dialogs.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  publishPage: 'src/features/enterprise-pages/jobs/job-publish-page.tsx',
  addressPicker: 'src/features/enterprise-pages/jobs/job-address-picker.tsx',
  salaryRange: 'src/features/enterprise-pages/jobs/job-salary-range-fields.tsx',
  addressBook: 'src/features/enterprise-pages/jobs/job-publish-address-book.ts',
  addressDialogs: 'src/features/enterprise-pages/jobs-management-board.addresses.tsx',
  routing: 'src/features/enterprise-pages/jobs/job-publish-routing.ts',
  createRoute: 'src/app/jobs/new/page.tsx',
  editRoute: 'src/app/jobs/[jobId]/edit/page.tsx',
  globalsCss: 'src/app/globals.css',
  typecheck: 'src/features/enterprise-pages/jobs-management-board.typecheck.ts',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

if (!source.jobsBoard.includes('请先完成企业认证') && !source.jobsBoard.includes('enterpriseJobCertificationRequiredMessage')) {
  violations.push('jobs-management-board.tsx must keep the auth interception copy "请先完成企业认证".');
}

for (const forbiddenToken of [
  'setEditorOpen(',
  'openCreateDrawer',
  'openEditDrawer',
  'handleSaveDraft',
  'handleSubmitReviewFromEditor',
  '<JobEditorFormContent',
]) {
  if (source.jobsBoard.includes(forbiddenToken)) {
    violations.push(`jobs-management-board.tsx must not keep publish drawer token "${forbiddenToken}".`);
  }
}

if (!source.jobsBoard.includes('router.push(ENTERPRISE_JOB_CREATE_ROUTE)')) {
  violations.push('jobs-management-board.tsx must route publishing entry to ENTERPRISE_JOB_CREATE_ROUTE.');
}

if (!source.jobsBoard.includes('router.push(buildEnterpriseJobEditRoute(job.jobId))')) {
  violations.push('jobs-management-board.tsx must route edit entry to buildEnterpriseJobEditRoute(job.jobId).');
}

for (const requiredToken of [
  'JobAddressPickerDialogs',
  '请选择工作地址',
  'enterpriseJobCertificationRequiredMessage',
  'resolveEnterpriseJobCertificationGate',
  'Result',
]) {
  if (!source.publishPage.includes(requiredToken)) {
    violations.push(`job-publish-page.tsx must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export const ENTERPRISE_JOB_CREATE_ROUTE = \'/jobs/new\'',
  'export function buildEnterpriseJobEditRoute',
]) {
  if (!source.routing.includes(requiredToken)) {
    violations.push(`job-publish-routing.ts must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'createMockEnterpriseJobAddresses',
  'createEnterpriseJobAddressOption',
  'getEnterpriseJobAddressSummary',
]) {
  if (!source.addressBook.includes(requiredToken)) {
    violations.push(`job-publish-address-book.ts must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function JobAddressSelectorModal',
  'export function JobAddressCreateModal',
  '<Radio',
  '使用',
  '新增地址',
  '保存并使用',
]) {
  if (!source.addressDialogs.includes(requiredToken)) {
    violations.push(`jobs-management-board.addresses.tsx must include "${requiredToken}".`);
  }
}

if (!source.jobsDialogs.includes('JobAddressPickerField')) {
  violations.push('jobs-management-board.dialogs.tsx must render address summary through JobAddressPickerField.');
}

if (!source.addressPicker.includes('selectedAddressSummary')) {
  violations.push('job-address-picker.tsx must render selectedAddressSummary in the address summary card.');
}

if (!source.addressPicker.includes('选择地址')) {
  violations.push('job-address-picker.tsx must render the "选择地址" action.');
}

if (source.jobsDialogs.includes("label=\"薪水月数\"") || source.salaryRange.includes("label=\"薪水月数\"")) {
  violations.push('publish form must remove the "薪水月数" label.');
}

if (!source.salaryRange.includes('label: `${value}薪`')) {
  violations.push('job-salary-range-fields.tsx must keep salary months options inside salary range with "薪" wording.');
}

if (!source.salaryRange.includes('请选择薪资薪数')) {
  violations.push('job-salary-range-fields.tsx must keep the refined salary months validation copy "请选择薪资薪数".');
}

if (!source.jobsConfig.includes('formatEnterpriseJobSalaryText')) {
  violations.push('jobs-management-board.config.tsx must use formatEnterpriseJobSalaryText for months-aware salary display.');
}

if (!source.globalsCss.includes('.enterprise-job-address-summary-card')) {
  violations.push('globals.css must include .enterprise-job-address-summary-card styling.');
}

if (source.globalsCss.includes('background: #eef4ff;') || source.globalsCss.includes('background: #d9e8ff;')) {
  violations.push('enterprise count tabs count badge must not keep colored background.');
}

for (const requiredToken of [
  'ENTERPRISE_JOB_CREATE_ROUTE',
  'buildEnterpriseJobEditRoute',
]) {
  if (!source.createRoute.includes('EnterpriseJobPublishPage') || !source.editRoute.includes('EnterpriseJobPublishPage')) {
    violations.push('jobs new/edit routes must render EnterpriseJobPublishPage.');
    break;
  }
  if (!source.typecheck.includes(requiredToken)) {
    violations.push(`jobs-management-board.typecheck.ts must guard "${requiredToken}".`);
  }
}

if (!source.typecheck.includes('请先完成企业认证')) {
  violations.push('jobs-management-board.typecheck.ts must guard the auth interception copy.');
}

if (violations.length > 0) {
  console.error('Enterprise job publish page auth/address UX guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise job publish page auth/address UX guard passed.');
