import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();
const boardFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/interviews-management-board.tsx',
);
const adapterFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/interviews/interview-management-adapter.ts',
);

const boardFileContent = fs.readFileSync(boardFilePath, 'utf8');
const adapterFileContent = fs.readFileSync(adapterFilePath, 'utf8');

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
}

if (/\bfetch\s*\(/.test(boardFileContent)) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: page must not fetch directly.');
}

if (!boardFileContent.includes('getInterviewDetail')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: interview detail drawer must read detail via adapter.');
}

if (!boardFileContent.includes('getInterviewActionDescriptors')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: action rules must come from adapter helper.');
}

for (const token of ['待补充', '企业招聘负责人']) {
  if (boardFileContent.includes(token)) {
    violations.push(`src/features/enterprise-pages/interviews-management-board.tsx: fallback field label "${token}" must not be hardcoded in page TSX.`);
  }
}

if (!boardFileContent.includes('messageApi.info(action.disabledReason)')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: interview actions must remain prepare-only and must not fake success.');
}

if (!boardFileContent.includes('interviewStatusOptions')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: page must consume adapter interviewStatusOptions.');
}

if (!adapterFileContent.includes('Object.values(InterviewStatus)')) {
  violations.push('src/features/enterprise-pages/interviews/interview-management-adapter.ts: status options must derive from InterviewStatus.');
}

if (!adapterFileContent.includes('export async function getInterviewDetail')) {
  violations.push('src/features/enterprise-pages/interviews/interview-management-adapter.ts: adapter must provide interview detail access for drawer.');
}

if (!adapterFileContent.includes('export function getInterviewApiFieldGapPolicy')) {
  violations.push('src/features/enterprise-pages/interviews/interview-management-adapter.ts: adapter must expose centralized API field gap policy.');
}

if (violations.length > 0) {
  console.error('Enterprise interview status alignment violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise interview status alignment guard passed.');
