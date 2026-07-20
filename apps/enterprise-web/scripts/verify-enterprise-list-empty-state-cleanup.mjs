import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');

function read(relativePath) {
  return readFileSync(join(root, relativePath), 'utf8');
}

function section(source, start, end) {
  return source.slice(source.indexOf(start), source.indexOf(end));
}

const jobsEmpty = section(
  read('src/features/enterprise-pages/jobs-management-board.config.tsx'),
  'export function renderJobsTableEmpty',
  'export function createJobColumns',
);
assert.match(jobsEmpty, /暂无职位数据/);
assert.doesNotMatch(jobsEmpty, /重新加载|发布第一个职位|onReload|href: '\/jobs\/new'/);

const applicationsEmpty = section(
  read('src/features/enterprise-pages/applications-management-board.config.tsx'),
  'export function renderApplicationsTableEmpty',
  'export function renderDeliveryDetailContent',
);
assert.match(applicationsEmpty, /发布职位获取投递/);
assert.doesNotMatch(applicationsEmpty, /重新加载|onReload/);

const interviewsEmpty = section(
  read('src/features/enterprise-pages/interviews/interviews-management-board.config.tsx'),
  'export function renderInterviewTableEmpty',
  'export function renderInterviewActionButtons',
);
assert.match(interviewsEmpty, /从收到的简历发起邀约/);
assert.doesNotMatch(interviewsEmpty, /重新加载|onReload/);

const candidatesEmpty = section(
  read('src/features/enterprise-pages/candidates-management-board.config.tsx'),
  'export function CandidateTableEmpty',
  'export function renderCandidateDetailContent',
);
assert.doesNotMatch(candidatesEmpty, /重新加载|onReload/);

console.log('enterprise list empty state cleanup verification passed');
