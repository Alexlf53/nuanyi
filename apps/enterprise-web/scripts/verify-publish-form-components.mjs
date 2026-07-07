import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  publishPage: 'src/features/enterprise-pages/jobs/job-publish-page.tsx',
  addressPicker: 'src/features/enterprise-pages/jobs/job-address-picker.tsx',
  salaryRange: 'src/features/enterprise-pages/jobs/job-salary-range-fields.tsx',
  formContent: 'src/features/enterprise-pages/jobs-management-board.dialogs.tsx',
  addressDialogs: 'src/features/enterprise-pages/jobs-management-board.addresses.tsx',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

if (!source.publishPage.includes('JobAddressPickerDialogs')) {
  violations.push('job-publish-page.tsx must compose address selector/create modals through JobAddressPickerDialogs.');
}

for (const forbiddenToken of [
  'JobAddressSelectorModal',
  'JobAddressCreateModal',
]) {
  if (source.publishPage.includes(forbiddenToken)) {
    violations.push(`job-publish-page.tsx must not directly import "${forbiddenToken}"; keep address modal wiring in job-address-picker.tsx.`);
  }
}

for (const requiredToken of [
  'export function JobAddressPickerField',
  'export function JobAddressPickerDialogs',
  'JobAddressSelectorModal',
  'JobAddressCreateModal',
  '选择地址',
  'selectedAddressSummary',
  'selectedAddressRegionText',
]) {
  if (!source.addressPicker.includes(requiredToken)) {
    violations.push(`job-address-picker.tsx must keep address picker token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function JobSalaryRangeFields',
  'name="salaryNegotiable"',
  'valuePropName="checked"',
  '薪资面议',
  'label="薪资范围"',
  "name={['salaryRange', 'min']}",
  "name={['salaryRange', 'max']}",
  "name={['salaryRange', 'months']}",
  'enterpriseJobSalaryMonthsOptions',
  'label: `${value}薪`',
  'disabled={input.salaryNegotiable}',
  '请选择薪资薪数',
]) {
  if (!source.salaryRange.includes(requiredToken)) {
    violations.push(`job-salary-range-fields.tsx must keep salary range token "${requiredToken}".`);
  }
}

if (source.salaryRange.includes('label="薪水月数"') || source.formContent.includes('label="薪水月数"')) {
  violations.push('salary months must not be restored as a standalone label.');
}

for (const requiredToken of [
  'JobAddressPickerField',
  'JobSalaryRangeFields',
]) {
  if (!source.formContent.includes(requiredToken)) {
    violations.push(`jobs-management-board.dialogs.tsx must use "${requiredToken}" instead of inline publish form sections.`);
  }
}

for (const requiredToken of [
  'title="选择已有地址"',
  '<Radio',
  '使用',
  '新增地址',
  'title="新增地址"',
  '保存并使用',
]) {
  if (!source.addressDialogs.includes(requiredToken)) {
    violations.push(`jobs-management-board.addresses.tsx must keep modal hierarchy token "${requiredToken}".`);
  }
}

if (source.jobsBoard.includes('setEditorOpen(') || source.jobsBoard.includes('<JobEditorFormContent')) {
  violations.push('jobs-management-board.tsx must not restore publish/edit drawer form flow.');
}

if (!source.jobsBoard.includes('messageApi.warning(enterpriseJobCertificationRequiredMessage)')) {
  violations.push('jobs-management-board.tsx must keep publish entry certification interception copy.');
}

for (const [name, content] of [
  ['jobs-management-board.tsx', source.jobsBoard],
  ['job-publish-page.tsx', source.publishPage],
]) {
  if (!content.includes('resolveEnterpriseJobCertificationGate')) {
    violations.push(`${name} must keep publishing certification gate sourced from company onboarding adapter.`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise publish form component guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise publish form component guard passed.');
