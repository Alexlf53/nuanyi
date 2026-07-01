import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();
const boardFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/applications-management-board.tsx',
);
const adapterFilePath = path.join(
  workspaceRoot,
  'src/features/enterprise-pages/applications/delivery-management-adapter.ts',
);

const boardFileContent = fs.readFileSync(boardFilePath, 'utf8');
const adapterFileContent = fs.readFileSync(adapterFilePath, 'utf8');

const violations = [];

const forbiddenBoardPatterns = [
  { pattern: /label="经验"/, message: 'applications board must not hardcode the old 经验 filter label.' },
  { pattern: /label="学历"/, message: 'applications board must not hardcode the old 学历 filter label.' },
  { pattern: /title:\s*'经验'/, message: 'applications board must not hardcode the old 经验 column title.' },
  { pattern: /title:\s*'学历'/, message: 'applications board must not hardcode the old 学历 column title.' },
  { pattern: /resumeExperience:\s*'all'/, message: 'applications board must not fake 工作年限 "全部" via all initial value.' },
  { pattern: /resumeEducation:\s*'all'/, message: 'applications board must not fake 最高学历 "全部" via all initial value.' },
  { pattern: /高中\/中专|硕士及以上/, message: 'applications board must not render legacy education labels directly.' },
];

for (const { pattern, message } of forbiddenBoardPatterns) {
  if (pattern.test(boardFileContent)) {
    violations.push(`src/features/enterprise-pages/applications-management-board.tsx: ${message}`);
  }
}

if (!boardFileContent.includes('deliveryResumeFieldLabels')) {
  violations.push('src/features/enterprise-pages/applications-management-board.tsx: must consume deliveryResumeFieldLabels from adapter.');
}

if (/deliveryWorkYearsOptions\s*=\s*\[[^\]]*不限/s.test(adapterFileContent)) {
  violations.push('src/features/enterprise-pages/applications/delivery-management-adapter.ts: deliveryWorkYearsOptions must not include 不限.');
}

if (/deliveryHighestEducationOptions\s*=\s*\[[^\]]*不限/s.test(adapterFileContent)) {
  violations.push('src/features/enterprise-pages/applications/delivery-management-adapter.ts: deliveryHighestEducationOptions must not include 不限.');
}

if (violations.length > 0) {
  console.error('Enterprise resume field dictionary alignment violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise resume field dictionary alignment guard passed.');
