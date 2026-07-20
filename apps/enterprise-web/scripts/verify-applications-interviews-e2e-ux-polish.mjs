import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = [
  'src/features/enterprise-pages/applications-management-board.tsx',
  'src/features/enterprise-pages/applications-management-board.config.tsx',
  'src/features/enterprise-pages/interviews-management-board.tsx',
  'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  'src/features/enterprise-pages/interviews/interview-detail-state-shell.tsx',
  'src/features/enterprise-pages/applications/delivery-management-adapter.ts',
  'src/features/enterprise-pages/interviews/interview-management-adapter.ts',
];

const fileContents = new Map(
  files.map((relativePath) => [
    relativePath,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

const applicationsBoard = fileContents.get('src/features/enterprise-pages/applications-management-board.tsx') ?? '';
const applicationsBoardConfig = fileContents.get('src/features/enterprise-pages/applications-management-board.config.tsx') ?? '';
const interviewsBoard = fileContents.get('src/features/enterprise-pages/interviews-management-board.tsx') ?? '';
const interviewsBoardConfig = fileContents.get('src/features/enterprise-pages/interviews/interviews-management-board.config.tsx') ?? '';
const interviewDetailStateShell = fileContents.get('src/features/enterprise-pages/interviews/interview-detail-state-shell.tsx') ?? '';

for (const [relativePath, content] of fileContents) {
  for (const token of ['pending_assignment', 'pending_follow', 'following', '待分配', '待跟进', '跟进中', '已完单']) {
    if (content.includes(token)) {
      violations.push(`${relativePath}: must not expose platform lead status token "${token}" on enterprise applications/interviews surfaces.`);
    }
  }

  for (const token of ['no_show', '爽约', '已爽约']) {
    if (content.includes(token)) {
      violations.push(`${relativePath}: must not expose forbidden interview token "${token}" on enterprise applications/interviews surfaces.`);
    }
  }
}

if (applicationsBoard.includes('fetch(') || interviewsBoard.includes('fetch(')) {
  violations.push('enterprise applications/interviews pages must not fetch directly.');
}

if (applicationsBoard.includes('/enterprise/applications/')) {
  violations.push('applications page must not hardcode enterprise application endpoints.');
}

if (interviewsBoard.includes('/enterprise/interviews/')) {
  violations.push('interviews page must not hardcode enterprise interview endpoints.');
}

const forbiddenUiErrorTokens = [
  'Internal Server Error',
  'Failed to fetch',
  'Unauthorized',
  'Forbidden',
  'NetworkError',
  'TypeError:',
  'x-enterprise-session-',
  'Authorization',
  '/api/v1/enterprise/',
];

for (const token of forbiddenUiErrorTokens) {
  if (applicationsBoard.includes(token)) {
    violations.push(`applications page must not surface raw internal token "${token}" in user-facing feedback.`);
  }
  if (interviewsBoard.includes(token)) {
    violations.push(`interviews page must not surface raw internal token "${token}" in user-facing feedback.`);
  }
}

if (/\bError:\s/.test(applicationsBoard)) {
  violations.push('applications page must not surface raw internal token "Error:" in user-facing feedback.');
}

if (/\bError:\s/.test(interviewsBoard)) {
  violations.push('interviews page must not surface raw internal token "Error:" in user-facing feedback.');
}

if (!applicationsBoard.includes('listErrorMessage')) {
  violations.push('applications page must keep dedicated list error state for safe empty/error feedback.');
}

if (!applicationsBoard.includes('detailErrorMessage')) {
  violations.push('applications page must keep dedicated detail error state for safe drawer feedback.');
}

if (!applicationsBoard.includes('runningActionKey')) {
  violations.push('applications page must keep row-scoped action loading state to prevent duplicate clicks.');
}

const applicationsListEmpty = applicationsBoardConfig.slice(
  applicationsBoardConfig.indexOf('export function renderApplicationsTableEmpty'),
  applicationsBoardConfig.indexOf('export function renderDeliveryDetailContent'),
);
if (applicationsListEmpty.includes('重新加载') || applicationsListEmpty.includes('onReload')) {
  violations.push('applications list empty state must not expose unavailable reload guidance.');
}

if (!applicationsBoardConfig.includes('重试加载')) {
  violations.push('applications detail failures must retain a localized retry affordance.');
}

if (!interviewsBoard.includes('listErrorMessage')) {
  violations.push('interviews page must keep dedicated list error state for safe empty/error feedback.');
}

if (!interviewsBoard.includes('detailErrorMessage')) {
  violations.push('interviews page must keep dedicated detail error state for safe drawer feedback.');
}

if (!interviewsBoard.includes('runningActionKey')) {
  violations.push('interviews page must keep action loading state to prevent duplicate clicks.');
}

const interviewsListEmpty = interviewsBoardConfig.slice(
  interviewsBoardConfig.indexOf('export function renderInterviewTableEmpty'),
  interviewsBoardConfig.indexOf('export function renderInterviewActionButtons'),
);
if (interviewsListEmpty.includes('重新加载') || interviewsListEmpty.includes('onReload')) {
  violations.push('interviews list empty state must not expose unavailable reload guidance.');
}

if (!interviewDetailStateShell.includes('重试加载')) {
  violations.push('interviews detail failures must retain a localized retry affordance.');
}

for (const token of ['scheduledAt:', 'contactMethod:', 'contactName:', 'contactPhone:', 'addressOrLink:']) {
  if (interviewsBoard.includes(token)) {
    violations.push(`interviews page must not author reinvite request field payload token "${token}" before contract lands.`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise applications/interviews e2e UX polish guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise applications/interviews e2e UX polish guard passed.');
