import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();
const boardFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/interviews-management-board.tsx',
);
const boardConfigFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
);
const adapterFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/interviews/interview-management-adapter.ts',
);
const apiClientFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/interviews/interview-api-client.ts',
);
const actionsFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/interviews/interview-actions.ts',
);
const mockFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/interviews/interview-mock.ts',
);
const policyFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/interviews/interview-policy.ts',
);
const mapperFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/interviews/interview-mapper.ts',
);

const boardFileContent = fs.readFileSync(boardFilePath, 'utf8');
const boardConfigFileContent = fs.readFileSync(boardConfigFilePath, 'utf8');
const adapterFileContent = fs.readFileSync(adapterFilePath, 'utf8');
const apiClientFileContent = fs.readFileSync(apiClientFilePath, 'utf8');
const actionsFileContent = fs.readFileSync(actionsFilePath, 'utf8');
const mockFileContent = fs.readFileSync(mockFilePath, 'utf8');
const policyFileContent = fs.readFileSync(policyFilePath, 'utf8');
const mapperFileContent = fs.readFileSync(mapperFilePath, 'utf8');

const forbiddenStatusTokens = [
  '企业待确认',
  '待改期',
  '已确认',
  '已爽约',
  'no_show',
];

const violations = [];

for (const token of forbiddenStatusTokens) {
  if (boardFileContent.includes(token)) {
    violations.push(`src/features/enterprise-pages/interviews-management-board.tsx: forbidden legacy interview status token "${token}"`);
  }
  if (adapterFileContent.includes(token)) {
    violations.push(`src/features/enterprise-pages/interviews/interview-management-adapter.ts: forbidden legacy interview status token "${token}"`);
  }
  if (policyFileContent.includes(token)) {
    violations.push(`src/features/enterprise-pages/interviews/interview-policy.ts: forbidden legacy interview status token "${token}"`);
  }
  if (mockFileContent.includes(token)) {
    violations.push(`src/features/enterprise-pages/interviews/interview-mock.ts: forbidden legacy interview status token "${token}"`);
  }
}

if (/\bfetch\s*\(/.test(boardFileContent)) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: page must not fetch directly.');
}

if (!boardFileContent.includes('getInterviewDetail')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: interview detail drawer must read detail via adapter.');
}

if (!boardFileContent.includes('getInterviewActionDescriptors') && !boardConfigFileContent.includes('getInterviewActionDescriptors')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: action rules must come from adapter helper.');
}

if (!boardFileContent.includes('executeEnterpriseInterviewAction')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: interview actions must execute through adapter helper.');
}

if (!boardFileContent.includes('getInterviewReinviteFormGapPolicy')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: reinvite form gap hint must come from adapter policy.');
}

if (boardFileContent.includes('/enterprise/interviews/')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: page must not hardcode enterprise interview action URLs.');
}

for (const token of ['待补充', '企业招聘负责人']) {
  if (boardFileContent.includes(token)) {
    violations.push(`src/features/enterprise-pages/interviews-management-board.tsx: fallback field label "${token}" must not be hardcoded in page TSX.`);
  }
}

if (!boardFileContent.includes('isExecutableInterviewActionKey')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: page must gate non-executable action keys through adapter helper.');
}

if (!boardFileContent.includes('interviewStatusOptions') && !boardConfigFileContent.includes('interviewStatusOptions')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: page must consume adapter interviewStatusOptions.');
}

if (boardFileContent.includes('buildInterviewActionRequest(')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: page must not build interview action requests directly.');
}

for (const token of ['scheduledAt:', 'contactMethod:', 'contactName:', 'contactPhone:', 'addressOrLink:']) {
  if (boardFileContent.includes(token)) {
    violations.push(`src/features/enterprise-pages/interviews-management-board.tsx: reinvite request field payload token "${token}" must not be authored in page TSX before contract lands.`);
  }
}

if (
  !adapterFileContent.includes('interviewStatusOptions')
  || !policyFileContent.includes('Object.values(InterviewStatus)')
) {
  violations.push('src/features/enterprise-pages/interviews/interview adapter/policy must derive status options from InterviewStatus.');
}

if (!adapterFileContent.includes('export async function getInterviewDetail')) {
  violations.push('src/features/enterprise-pages/interviews/interview-management-adapter.ts: adapter must provide interview detail access for drawer.');
}

if (
  !adapterFileContent.includes('getInterviewApiFieldGapPolicy')
  || !policyFileContent.includes('export function getInterviewApiFieldGapPolicy')
) {
  violations.push('src/features/enterprise-pages/interviews/interview adapter/policy must expose centralized API field gap policy.');
}

if (
  !adapterFileContent.includes('getInterviewReinviteFormGapPolicy')
  || !policyFileContent.includes('export function getInterviewReinviteFormGapPolicy')
) {
  violations.push('src/features/enterprise-pages/interviews/interview adapter/policy must expose reinvite form gap policy.');
}

if (
  !adapterFileContent.includes("from './interview-actions'")
  || !actionsFileContent.includes('NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED')
) {
  violations.push('src/features/enterprise-pages/interviews/interview adapter/actions must keep the documented interview action env gate.');
}

if (
  !adapterFileContent.includes("from './interview-actions'")
  || !actionsFileContent.includes('export async function executeEnterpriseInterviewAction')
) {
  violations.push('src/features/enterprise-pages/interviews/interview adapter/actions must own interview action execution.');
}

if (
  !adapterFileContent.includes("from './interview-actions'")
  || !actionsFileContent.includes('export function getInterviewActionRequestPath')
) {
  violations.push('src/features/enterprise-pages/interviews/interview adapter/actions must own interview action request paths.');
}

if (
  !adapterFileContent.includes("from './interview-api-client'")
  || !apiClientFileContent.includes('export function getInterviewReadSource')
) {
  violations.push('src/features/enterprise-pages/interviews/interview adapter/api-client must own read source and API client boundary.');
}

if (!mapperFileContent.includes("findMockInterviewDetail(interviewId)")) {
  violations.push('src/features/enterprise-pages/interviews/interview-mapper.ts: mock detail fallback must stay inside mapper for API field gaps.');
}

const mockFixtureCount = (mockFileContent.match(/interviewId:\s*'interview-/g) ?? []).length;
if (mockFixtureCount < 2 || mockFixtureCount > 3) {
  violations.push('src/features/enterprise-pages/interviews/interview-mock.ts: mock shell must stay within 2-3 representative fixtures.');
}

if (
  !mockFileContent.includes('Exit path: once enterprise interview list/detail API stabilizes owner/round/location/latest-note')
  || !mockFileContent.includes('interview-mapper.ts only.')
) {
  violations.push('src/features/enterprise-pages/interviews/interview-mock.ts: mock file must record the runtime exit path back to real API plus mapper-only fallback.');
}

if (violations.length > 0) {
  console.error('Enterprise interview status alignment violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise interview status alignment guard passed.');
