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

if (!boardFileContent.includes('interviewStatusOptions')) {
  violations.push('src/features/enterprise-pages/interviews-management-board.tsx: page must consume adapter interviewStatusOptions.');
}

if (!adapterFileContent.includes('Object.values(InterviewStatus)')) {
  violations.push('src/features/enterprise-pages/interviews/interview-management-adapter.ts: status options must derive from InterviewStatus.');
}

if (violations.length > 0) {
  console.error('Enterprise interview status alignment violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise interview status alignment guard passed.');
