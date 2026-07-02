import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();
const files = [
  'src/features/enterprise-pages/applications-management-board.tsx',
  'src/features/enterprise-pages/applications/delivery-management-adapter.ts',
  'src/features/enterprise-pages/applications/delivery-mock.ts',
  'src/features/enterprise-pages/applications/delivery-policy.ts',
  'src/features/enterprise-pages/interviews-management-board.tsx',
  'src/features/enterprise-pages/interviews/interview-management-adapter.ts',
  'src/features/enterprise-pages/interviews/interview-mock.ts',
  'src/features/enterprise-pages/interviews/interview-policy.ts',
];

const fileContents = new Map(
  files.map((relativePath) => [
    relativePath,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

const forbiddenPlatformLeadTokens = [
  'pending_assignment',
  'pending_follow',
  'following',
  '待分配',
  '待跟进',
  '跟进中',
  '已完单',
];

for (const token of forbiddenPlatformLeadTokens) {
  for (const [relativePath, content] of fileContents) {
    if (content.includes(token)) {
      violations.push(`${relativePath}: must not expose platform lead pool status token "${token}" in enterprise resume/interview acceptance surface.`);
    }
  }
}

const forbiddenInterviewLegacyTokens = ['no_show', '爽约', '已爽约'];

for (const token of forbiddenInterviewLegacyTokens) {
  for (const [relativePath, content] of fileContents) {
    if (content.includes(token)) {
      violations.push(`${relativePath}: must not expose legacy interview token "${token}" in enterprise acceptance surface.`);
    }
  }
}

const applicationsBoard = fileContents.get('src/features/enterprise-pages/applications-management-board.tsx') ?? '';
const deliveryPolicy = fileContents.get('src/features/enterprise-pages/applications/delivery-policy.ts') ?? '';
const interviewsBoard = fileContents.get('src/features/enterprise-pages/interviews-management-board.tsx') ?? '';
const interviewsAdapter = fileContents.get('src/features/enterprise-pages/interviews/interview-management-adapter.ts') ?? '';
const interviewsPolicy = fileContents.get('src/features/enterprise-pages/interviews/interview-policy.ts') ?? '';

if (applicationsBoard.includes('fetch(') || interviewsBoard.includes('fetch(')) {
  violations.push('enterprise resume/interview pages must not fetch directly.');
}

if (applicationsBoard.includes('/enterprise/applications/')) {
  violations.push('applications page must not hardcode enterprise application endpoints.');
}

if (interviewsBoard.includes('/enterprise/interviews/')) {
  violations.push('interviews page must not hardcode enterprise interview endpoints.');
}

if (!applicationsBoard.includes('deliveryResumeFieldLabels')) {
  violations.push('applications page must continue consuming centralized resume field labels.');
}

if (/deliveryWorkYearsOptions\s*=\s*\[[^\]]*不限/s.test(deliveryPolicy)) {
  violations.push('delivery adapter must not include 不限 in work years options.');
}

if (/deliveryHighestEducationOptions\s*=\s*\[[^\]]*不限/s.test(deliveryPolicy)) {
  violations.push('delivery adapter must not include 不限 in highest education options.');
}

if (!interviewsBoard.includes('getInterviewReinviteFormGapPolicy')) {
  violations.push('interviews page must keep reinvite form gap hint sourced from adapter policy.');
}

if (interviewsBoard.includes('buildInterviewActionRequest(')) {
  violations.push('interviews page must not build reinvite or other interview action requests directly.');
}

for (const token of ['scheduledAt:', 'contactMethod:', 'contactName:', 'contactPhone:', 'addressOrLink:']) {
  if (interviewsBoard.includes(token)) {
    violations.push(`interviews page must not author reinvite request field payload token "${token}" before contract lands.`);
  }
}

if (
  !interviewsAdapter.includes('getInterviewReinviteFormGapPolicy')
  || !interviewsPolicy.includes('export function getInterviewReinviteFormGapPolicy')
) {
  violations.push('interview adapter/policy must expose reinvite form gap policy.');
}

if (violations.length > 0) {
  console.error('Enterprise resume/interview acceptance guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise resume/interview acceptance guard passed.');
