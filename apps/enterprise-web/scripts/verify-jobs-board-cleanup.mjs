import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const jobsBoard = fs.readFileSync(
  path.join(workspaceRoot, 'src/features/enterprise-pages/jobs-management-board.tsx'),
  'utf8',
);
const jobsBoardConfig = fs.readFileSync(
  path.join(workspaceRoot, 'src/features/enterprise-pages/jobs-management-board.config.tsx'),
  'utf8',
);
const jobsBoardDialogs = fs.readFileSync(
  path.join(workspaceRoot, 'src/features/enterprise-pages/jobs-management-board.dialogs.tsx'),
  'utf8',
);

const violations = [];

for (const forbiddenToken of [
  'fetch(',
  'requestEnterpriseJobApi',
  '/enterprise/jobs',
  'enterpriseJobSalaryMonthsOptions',
  'enterpriseJobSalaryMaxValue',
  'const auditStatusMeta',
  'const publishStatusMeta',
  'const actionLabelMap',
  'const experienceRequirementOptions',
  'const educationRequirementOptions',
  'const accessibilityTagOptions',
  'function RichTextDescriptionInput',
  'function JobDetailField',
]) {
  if (jobsBoard.includes(forbiddenToken)) {
    violations.push(`jobs-management-board.tsx must not own "${forbiddenToken}" after cleanup split.`);
  }
}

if (!jobsBoard.includes("from './jobs-management-board.config'")) {
  violations.push('jobs-management-board.tsx must consume jobs-management-board.config.tsx.');
}

if (!jobsBoard.includes("from './jobs-management-board.dialogs'")) {
  violations.push('jobs-management-board.tsx must consume jobs-management-board.dialogs.tsx.');
}

for (const requiredToken of [
  'export const auditStatusMeta',
  'export const publishStatusMeta',
  'export const experienceRequirementOptions',
  'export const educationRequirementOptions',
  'export function createJobColumns',
  'export function renderJobFilterForm',
  'export function renderJobsTableEmpty',
  "fixed: 'right'",
]) {
  if (!jobsBoardConfig.includes(requiredToken)) {
    violations.push(`jobs-management-board.config.tsx must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function JobEditorFormContent',
  'export function JobDetailDrawerContent',
  'function RichTextDescriptionInput',
  'function JobDetailField',
]) {
  if (!jobsBoardDialogs.includes(requiredToken)) {
    violations.push(`jobs-management-board.dialogs.tsx must include "${requiredToken}".`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise jobs board cleanup guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise jobs board cleanup guard passed.');
