import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  protectedPage: 'src/features/enterprise-shell/protected-page.tsx',
  companyBoard: 'src/features/enterprise-pages/company-profile-board.tsx',
  companyFlow: 'src/features/enterprise-pages/company/use-company-onboarding-flow.ts',
  companyApiAdapter: 'src/features/enterprise-pages/company/company-onboarding-api-adapter.ts',
  companyStatusCard: 'src/features/enterprise-pages/company/status-steps-card.tsx',
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  applicationActionRow: 'src/features/enterprise-pages/applications/application-action-row.tsx',
  deliveryPolicy: 'src/features/enterprise-pages/applications/delivery-policy.ts',
  deliveryMapper: 'src/features/enterprise-pages/applications/delivery-mapper.ts',
  interviewsBoard: 'src/features/enterprise-pages/interviews-management-board.tsx',
  interviewAgendaPanel: 'src/features/enterprise-pages/interviews/interview-agenda-panel.tsx',
  interviewDetailSections: 'src/features/enterprise-pages/interviews/interview-detail-sections.tsx',
  interviewDetailStateShell: 'src/features/enterprise-pages/interviews/interview-detail-state-shell.tsx',
  interviewTimelinePanel: 'src/features/enterprise-pages/interviews/interview-timeline-panel.tsx',
  interviewStatusPanel: 'src/features/enterprise-pages/interviews/interview-status-panel.tsx',
  interviewActionRow: 'src/features/enterprise-pages/interviews/interview-action-row.tsx',
  interviewPolicy: 'src/features/enterprise-pages/interviews/interview-policy.ts',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

function collectQuotedCopy(content) {
  return [...content.matchAll(/(['"`])((?:\\.|(?!\1)[\s\S])*[\u4e00-\u9fff][\s\S]*?)\1/g)]
    .map((match) => match[2]);
}

for (const [name, content] of [
  ['company-profile-board.tsx', source.companyBoard],
  ['use-company-onboarding-flow.ts', source.companyFlow],
  ['protected-page.tsx', source.protectedPage],
  ['applications-management-board.tsx', source.applicationsBoard],
  ['applications-management-board.config.tsx', source.applicationsConfig],
  ['application-action-row.tsx', source.applicationActionRow],
  ['delivery-policy.ts', source.deliveryPolicy],
  ['interviews-management-board.tsx', source.interviewsBoard],
  ['interview-agenda-panel.tsx', source.interviewAgendaPanel],
  ['interview-detail-sections.tsx', source.interviewDetailSections],
  ['interview-detail-state-shell.tsx', source.interviewDetailStateShell],
  ['interview-timeline-panel.tsx', source.interviewTimelinePanel],
  ['interview-status-panel.tsx', source.interviewStatusPanel],
  ['interview-action-row.tsx', source.interviewActionRow],
]) {
  const userFacingCopies = collectQuotedCopy(content);
  for (const token of ['API', '接口', 'DTO', 'fallback', 'mock', '字段缺口', 'env']) {
    if (userFacingCopies.some((copy) => copy.includes(token))) {
      violations.push(`${name} must not expose engineering token "${token}" in enterprise user-facing copy.`);
    }
  }
}

if (!source.companyBoard.includes("from './company/use-company-onboarding-flow'")) {
  violations.push('company-profile-board.tsx must import the neutral company onboarding flow facade.');
}

if (!source.companyBoard.includes('loadError')) {
  violations.push('company-profile-board.tsx must surface onboarding loadError instead of silently looking approved.');
}

for (const token of [
  '企业认证状态暂不可用',
  '当前未能确认企业认证状态，页面已按待提交资料展示，请稍后刷新重试。',
  '重新加载',
]) {
  if (!source.companyBoard.includes(token) && !source.companyFlow.includes(token)) {
    violations.push(`Company onboarding load failure must keep safe copy "${token}".`);
  }
}

for (const token of [
  '企业认证暂不可用，请稍后重试',
  '请重新登录后再试',
]) {
  if (!source.companyApiAdapter.includes(token)) {
    violations.push(`company-onboarding-api-adapter.ts must keep safe certification error copy "${token}".`);
  }
}

for (const forbiddenToken of [
  '企业入驻接口返回失败',
  '企业入驻接口缺少 data 字段',
  '企业入驻接口请求失败：',
]) {
  if (source.companyApiAdapter.includes(forbiddenToken)) {
    violations.push(`company-onboarding-api-adapter.ts must not expose engineering error copy "${forbiddenToken}".`);
  }
}

for (const token of [
  '待平台审核 / ',
  '企业认证已通过 / ',
  '企业认证资料已提交，请等待平台审核结果。',
  '当前仅表示企业认证已通过，可继续企业端资料维护和职位操作。',
]) {
  if (!source.companyStatusCard.includes(token)) {
    violations.push(`status-steps-card.tsx must keep demo-safe company onboarding copy "${token}".`);
  }
}

if (fs.existsSync(path.join(workspaceRoot, 'src/features/enterprise-pages/company/use-company-onboarding-mock-flow.ts'))) {
  violations.push('company onboarding flow facade filename must not include mock after naming closeout.');
}

for (const token of [
  'pending_assignment',
  'pending_follow',
  'following',
  '待分配',
  '待跟进',
  '跟进中',
  '已完单',
  '客服跟进状态',
]) {
  for (const [name, content] of [
    ['applications-management-board.tsx', source.applicationsBoard],
    ['applications-management-board.config.tsx', source.applicationsConfig],
    ['delivery-policy.ts', source.deliveryPolicy],
    ['delivery-mapper.ts', source.deliveryMapper],
    ['interviews-management-board.tsx', source.interviewsBoard],
    ['interview-policy.ts', source.interviewPolicy],
    ['interview-status-panel.tsx', source.interviewStatusPanel],
    ['interview-action-row.tsx', source.interviewActionRow],
  ]) {
    if (content.includes(token)) {
      violations.push(`${name} must not mix platform lead/customer-follow status token "${token}" into enterprise applications/interviews surfaces.`);
    }
  }
}

for (const token of ['no_show', '爽约', '已爽约', 'continue_processing', '继续处理中']) {
  for (const [name, content] of [
    ['applications-management-board.tsx', source.applicationsBoard],
    ['applications-management-board.config.tsx', source.applicationsConfig],
    ['delivery-policy.ts', source.deliveryPolicy],
    ['interviews-management-board.tsx', source.interviewsBoard],
    ['interview-policy.ts', source.interviewPolicy],
    ['interview-status-panel.tsx', source.interviewStatusPanel],
    ['interview-action-row.tsx', source.interviewActionRow],
  ]) {
    if (content.includes(token)) {
      violations.push(`${name} must not expose legacy resume/interview status token "${token}".`);
    }
  }
}

if (!source.deliveryPolicy.includes('等待系统返回可执行操作')) {
  violations.push('delivery-policy.ts must keep productized disabled copy for pending action readiness.');
}

for (const token of [
  '邀约面试功能准备中，请稍后再试。',
  '标记合适功能准备中，请稍后再试。',
  '标记不合适功能准备中，请稍后再试。',
]) {
  if (!source.applicationsConfig.includes(token)) {
    violations.push(`applications-management-board.config.tsx must keep productized application action readiness copy "${token}".`);
  }
}

if (violations.length > 0) {
  console.error('Enterprise certification readiness gate violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise certification readiness gate passed.');
