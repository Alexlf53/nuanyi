import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  deliveryPolicy: 'src/features/enterprise-pages/applications/delivery-policy.ts',
  interviewsBoard: 'src/features/enterprise-pages/interviews-management-board.tsx',
  interviewsConfig: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  interviewPolicy: 'src/features/enterprise-pages/interviews/interview-policy.ts',
  filterLayout: 'src/features/enterprise-pages/filters/enterprise-filter-layout.ts',
  searchCard: 'src/features/enterprise-pages/filters/enterprise-search-card.tsx',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const [name, content] of [
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['interviews-management-board.config.tsx', source.interviewsConfig],
]) {
  if (!content.includes('EnterpriseSearchCard')) {
    violations.push(`${name} must keep EnterpriseSearchCard for the shared responsive filter shell.`);
  }
  for (const requiredToken of [
    'ENTERPRISE_FILTER_ACTIONS_CLASS_NAME',
  ]) {
    if (!content.includes(requiredToken)) {
      violations.push(`${name} must keep the shared responsive filter token "${requiredToken}".`);
    }
  }
}

for (const requiredToken of [
  "resumeEducation: '最高学历'",
  "resumeExperience: '工作年限'",
  "export const deliveryWorkYearsOptions = ['应届生', '1年以内', '1-3年', '3-5年', '5-10年', '10年以上'] as const;",
  "export const deliveryHighestEducationOptions = ['初中及以下', '中专/中技', '高中', '大专', '本科', '硕士', '博士'] as const;",
  '[ApplicationStatus.Submitted]: { label: applicationStatusMeta[ApplicationStatus.Submitted].label, color: \'#8c8c8c\' }',
  '[ApplicationStatus.Viewed]: { label: applicationStatusMeta[ApplicationStatus.Viewed].label, color: \'#1677ff\' }',
  '[ApplicationStatus.SuitablePendingInvite]: { label: applicationStatusMeta[ApplicationStatus.SuitablePendingInvite].label, color: \'#389e0d\' }',
  '[ApplicationStatus.NotSuitable]: { label: applicationStatusMeta[ApplicationStatus.NotSuitable].label, color: \'#cf1322\' }',
]) {
  if (!source.deliveryPolicy.includes(requiredToken)) {
    violations.push(`delivery-policy.ts must keep frozen resume MVP token "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  'pending_assignment',
  'pending_follow',
  'following',
  '待分配',
  '待跟进',
  '跟进中',
  '已完单',
  'no_show',
  '爽约',
  '已爽约',
  '继续处理中',
]) {
  for (const [name, content] of [
    ['applications-management-board.tsx', source.applicationsBoard],
    ['applications-management-board.config.tsx', source.applicationsConfig],
    ['interviews-management-board.tsx', source.interviewsBoard],
    ['interviews-management-board.config.tsx', source.interviewsConfig],
  ]) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not expose forbidden resume/interview token "${forbiddenToken}" in enterprise MVP freeze surface.`);
    }
  }
}

if (/deliveryWorkYearsOptions\s*=\s*\[[^\]]*不限/s.test(source.deliveryPolicy)) {
  violations.push('delivery-policy.ts must not include 不限 in resume work years filter options.');
}

if (/deliveryHighestEducationOptions\s*=\s*\[[^\]]*不限/s.test(source.deliveryPolicy)) {
  violations.push('delivery-policy.ts must not include 不限 in resume highest education filter options.');
}

if (!source.applicationsBoard.includes('deliveryResumeFieldLabels')) {
  violations.push('applications-management-board.tsx must keep centralized resume field labels.');
}

if (!source.interviewsConfig.includes('interviewStatusOptions')) {
  violations.push('interviews-management-board.config.tsx must keep status options sourced from interview policy.');
}

if (!source.interviewPolicy.includes('const interviewStatuses = Object.values(InterviewStatus) as InterviewStatus[];')) {
  violations.push('interview-policy.ts must derive interview status options from shared-kernel InterviewStatus.');
}

if (!source.filterLayout.includes("export const ENTERPRISE_FILTER_FORM_CLASS_NAME = 'enterprise-filter-form'")) {
  violations.push('enterprise-filter-layout.ts must keep the shared enterprise filter form class token.');
}

for (const requiredToken of [
  'ENTERPRISE_FILTER_FORM_CLASS_NAME',
  'ENTERPRISE_FILTER_GRID_CLASS_NAME',
]) {
  if (!source.searchCard.includes(requiredToken)) {
    violations.push(`enterprise-search-card.tsx must keep the shared responsive filter shell token "${requiredToken}".`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise resume MVP freeze gate violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise resume MVP freeze gate passed.');
