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
assert.doesNotMatch(jobsEmpty, /Button|href:|onClick|onReload|重新加载|发布第一个职位/);

const applicationsEmpty = section(
  read('src/features/enterprise-pages/applications-management-board.config.tsx'),
  'export function renderApplicationsTableEmpty',
  'export function renderDeliveryDetailContent',
);
assert.match(applicationsEmpty, /暂无收到的简历/);
assert.doesNotMatch(applicationsEmpty, /Button|href:|onClick|onReload|重新加载|发布职位获取投递/);

const interviewsEmpty = section(
  read('src/features/enterprise-pages/interviews/interviews-management-board.config.tsx'),
  'export function renderInterviewTableEmpty',
  'export function renderInterviewActionButtons',
);
assert.match(interviewsEmpty, /暂无面试记录/);
assert.doesNotMatch(interviewsEmpty, /Button|href:|onClick|onReload|重新加载|从收到的简历发起邀约/);

const candidatesEmpty = section(
  read('src/features/enterprise-pages/candidates-management-board.config.tsx'),
  'export function CandidateTableEmpty',
  'export function renderCandidateDetailContent',
);
assert.doesNotMatch(candidatesEmpty, /Button|href:|onClick|onReload|重新加载/);

console.log('enterprise list empty state cleanup verification passed');
