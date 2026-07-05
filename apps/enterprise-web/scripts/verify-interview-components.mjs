import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  packageJson: 'package.json',
  board: 'src/features/enterprise-pages/interviews-management-board.tsx',
  config: 'src/features/enterprise-pages/interviews/interviews-management-board.config.tsx',
  statusPanel: 'src/features/enterprise-pages/interviews/interview-status-panel.tsx',
  actionRow: 'src/features/enterprise-pages/interviews/interview-action-row.tsx',
  agendaPanel: 'src/features/enterprise-pages/interviews/interview-agenda-panel.tsx',
  detailStateShell: 'src/features/enterprise-pages/interviews/interview-detail-state-shell.tsx',
  detailSections: 'src/features/enterprise-pages/interviews/interview-detail-sections.tsx',
  timelinePanel: 'src/features/enterprise-pages/interviews/interview-timeline-panel.tsx',
  contract: 'src/features/enterprise-pages/interviews/interview-contract.ts',
  policy: 'src/features/enterprise-pages/interviews/interview-policy.ts',
  actions: 'src/features/enterprise-pages/interviews/interview-actions.ts',
  adapter: 'src/features/enterprise-pages/interviews/interview-management-adapter.ts',
  mock: 'src/features/enterprise-pages/interviews/interview-mock.ts',
  globals: 'src/app/globals.css',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const requiredToken of [
  'InterviewStatusPanel',
  'InterviewActionRow',
  'buildInterviewActionStateKey',
  'InterviewDetailSections',
  'InterviewTimelinePanel',
  'InterviewAgendaPanel',
  'InterviewDetailStateShell',
]) {
  if (!source.board.includes(requiredToken) && !source.config.includes(requiredToken)) {
    violations.push(`interview board/config must use component token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function InterviewStatusPanel',
  'getInterviewStatusPresentation',
  'variant?: \'compact\' | \'detail\' | \'title\'',
  '<Badge',
  '<Tag',
  'enterprise-interview-status-panel',
]) {
  if (!source.statusPanel.includes(requiredToken)) {
    violations.push(`interview-status-panel.tsx must keep status presentation token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function InterviewActionRow',
  'actions: InterviewActionDescriptor[]',
  'buildInterviewActionStateKey',
  'resolveEnterpriseInterviewActionPermission',
  'danger={action.danger}',
  'disabled={!permission.enabled || Boolean(input.runningActionKey)}',
  'enterprise-interview-action-row',
]) {
  if (!source.actionRow.includes(requiredToken)) {
    violations.push(`interview-action-row.tsx must keep action row token "${requiredToken}".`);
  }
}

if (!source.contract.includes("danger?: boolean")) {
  violations.push('interview-contract.ts must keep danger as display-only action metadata.');
}

if (!source.policy.includes("key: 'mark_not_passed'") || !source.policy.includes('danger: true')) {
  violations.push('interview-policy.ts must keep 暂未通过 as a danger action descriptor.');
}

for (const forbiddenToken of [
  'no_show',
  '爽约',
  '已爽约',
  'ContinueProcessing',
  '继续处理中',
  'pending_assignment',
  '待分配',
  '待跟进',
  '跟进中',
  '已完单',
]) {
  for (const [name, content] of [
    ['interviews-management-board.tsx', source.board],
    ['interviews-management-board.config.tsx', source.config],
    ['interview-status-panel.tsx', source.statusPanel],
    ['interview-action-row.tsx', source.actionRow],
    ['interview-agenda-panel.tsx', source.agendaPanel],
    ['interview-detail-state-shell.tsx', source.detailStateShell],
    ['interview-detail-sections.tsx', source.detailSections],
    ['interview-timeline-panel.tsx', source.timelinePanel],
    ['interview-policy.ts', source.policy],
    ['interview-mock.ts', source.mock],
  ]) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not expose forbidden interview/resume/platform status token "${forbiddenToken}".`);
    }
  }
}

if (source.board.includes('fetch(') || source.config.includes('fetch(')) {
  violations.push('interview page/config must not directly fetch APIs.');
}

if (!source.actions.includes('actionExecuted: false')) {
  violations.push('interview-actions.ts must keep no-pseudo-success feedback when action API is not enabled.');
}

if (!source.actions.includes('NEXT_PUBLIC_ENTERPRISE_INTERVIEW_ACTIONS_ENABLED')) {
  violations.push('interview-actions.ts must keep the interview action API readiness gate.');
}

if (!source.adapter.includes("from './interview-actions'")) {
  violations.push('interview-management-adapter.ts must keep action execution owned by interview-actions.');
}

if (!source.globals.includes('enterprise-interview-action-row')) {
  violations.push('globals.css must keep interview action row layout class.');
}

if (!source.globals.includes('enterprise-interview-status-panel')) {
  violations.push('globals.css must keep interview status panel layout class.');
}

if (!source.globals.includes('.enterprise-interview-action-row .ant-btn-dangerous:not(:disabled)')) {
  violations.push('globals.css must keep interview danger action color rule.');
}

if (violations.length > 0) {
  console.error('Enterprise interview component guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise interview component guard passed.');
