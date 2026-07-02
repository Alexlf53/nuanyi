import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  jobsBoard: 'src/features/enterprise-pages/jobs-management-board.tsx',
  jobsConfig: 'src/features/enterprise-pages/jobs-management-board.config.tsx',
  jobsDialogs: 'src/features/enterprise-pages/jobs-management-board.dialogs.tsx',
  jobsAdapter: 'src/features/enterprise-pages/jobs/job-management-adapter.ts',
  jobsApiClient: 'src/features/enterprise-pages/jobs/job-api-client.ts',
  jobsActions: 'src/features/enterprise-pages/jobs/job-actions.ts',
  jobsMapper: 'src/features/enterprise-pages/jobs/job-mapper.ts',
  jobsContract: 'src/features/enterprise-pages/jobs/job-contract.ts',
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const forbiddenToken of [
  'requestEnterpriseJobApi(',
  'buildEnterpriseJobApiListQuery(',
  'toEnterpriseJobApiDraftInput(',
  'normalizeEnterpriseJobSalaryRange(',
  'normalizeEnterpriseJobActions(',
  'fetch(',
  '/enterprise/jobs',
]) {
  if (source.jobsBoard.includes(forbiddenToken)) {
    violations.push(`jobs-management-board.tsx must not own "${forbiddenToken}" after jobs adapter split.`);
  }
}

if (!source.jobsAdapter.includes("from './job-api-client'")) {
  violations.push('job-management-adapter.ts must consume job-api-client.ts.');
}

if (!source.jobsAdapter.includes("from './job-actions'")) {
  violations.push('job-management-adapter.ts must consume job-actions.ts.');
}

if (!source.jobsAdapter.includes("from './job-mapper'")) {
  violations.push('job-management-adapter.ts must consume job-mapper.ts.');
}

for (const requiredToken of [
  'export function getJobApiSource',
  'export async function listEnterpriseJobsFromApi',
  'export async function getEnterpriseJobFromApi',
  'export async function requestEnterpriseJobApi',
]) {
  if (!source.jobsApiClient.includes(requiredToken)) {
    violations.push(`job-api-client.ts must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function buildEnterpriseJobDraftSaveRequest',
  'export async function saveEnterpriseJobDraftFromApi',
  'export async function submitEnterpriseJobForReviewFromApi',
  'export async function publishEnterpriseJobFromApi',
  'export async function unpublishEnterpriseJobFromApi',
  'export async function deleteEnterpriseJobFromApi',
]) {
  if (!source.jobsActions.includes(requiredToken)) {
    violations.push(`job-actions.ts must include "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function toEnterpriseJobApiDraftInput',
  'export function fromEnterpriseJobApiRecord',
  'export function normalizeEnterpriseJobActions',
  'export function normalizeEnterpriseJobSalaryRange',
]) {
  if (!source.jobsMapper.includes(requiredToken)) {
    violations.push(`job-mapper.ts must include "${requiredToken}".`);
  }
}

if (!source.applicationsBoard.includes("from './applications-management-board.config'")) {
  violations.push('applications-management-board.tsx must consume applications-management-board.config.tsx.');
}

for (const forbiddenToken of [
  'const statusOptions',
  'const experienceOptions',
  'const educationOptions',
  'function DeliveryStatusText',
  'function DeliveryDetailSection',
  'deliveryStatusMeta',
  'deliveryHighestEducationOptions',
  'deliveryWorkYearsOptions',
  'pending_assignment',
  'pending_follow',
  'following',
  '待分配',
  '待跟进',
  '跟进中',
  '已完单',
  'ContinueProcessing',
  '继续处理中',
  'no_show',
  '爽约',
  '已爽约',
]) {
  if (source.applicationsBoard.includes(forbiddenToken)) {
    violations.push(`applications-management-board.tsx must not own "${forbiddenToken}" after config split.`);
  }
}

for (const requiredToken of [
  'export function renderApplicationsSummaryCards',
  'export function renderApplicationsFilterForm',
  'export function createApplicationsColumns',
  'export function renderApplicationsTableEmpty',
  'export function renderDeliveryDetailContent',
]) {
  if (!source.applicationsConfig.includes(requiredToken)) {
    violations.push(`applications-management-board.config.tsx must include "${requiredToken}".`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise jobs/applications structure guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise jobs/applications structure guard passed.');
