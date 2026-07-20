import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  board: 'src/features/enterprise-pages/interviews-management-board.tsx',
  agendaPanel: 'src/features/enterprise-pages/interviews/interview-agenda-panel.tsx',
  detailStateShell: 'src/features/enterprise-pages/interviews/interview-detail-state-shell.tsx',
  detailSections: 'src/features/enterprise-pages/interviews/interview-detail-sections.tsx',
  timelinePanel: 'src/features/enterprise-pages/interviews/interview-timeline-panel.tsx',
  statusPanel: 'src/features/enterprise-pages/interviews/interview-status-panel.tsx',
  actionRow: 'src/features/enterprise-pages/interviews/interview-action-row.tsx',
  actions: 'src/features/enterprise-pages/interviews/interview-actions.ts',
  mock: 'src/features/enterprise-pages/interviews/interview-mock.ts',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const requiredToken of [
  'InterviewDetailStateShell',
  'InterviewDetailSections',
]) {
  if (!source.board.includes(requiredToken)) {
    violations.push(`interviews-management-board.tsx must compose interview page through "${requiredToken}".`);
  }
}

for (const forbiddenToken of [
  'InterviewAgendaPanel',
  'InterviewTimelinePanel',
  'PageSection',
  '面试日程',
]) {
  if (source.board.includes(forbiddenToken)) {
    violations.push(`interviews-management-board.tsx must not retain removed interview layout token "${forbiddenToken}".`);
  }
}

if (source.board.includes('今日暂无面试安排') || source.board.includes('面试详情加载中') || source.board.includes('重试加载')) {
  violations.push('interviews-management-board.tsx must not own agenda or detail state user-facing copy.');
}

for (const requiredToken of [
  'export function InterviewAgendaPanel',
  'InterviewStatusPanel',
  '今日暂无面试安排',
  'record.scheduledAt.slice(11, 16)',
]) {
  if (!source.agendaPanel.includes(requiredToken)) {
    violations.push(`interview-agenda-panel.tsx must keep agenda token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function InterviewDetailStateShell',
  '面试详情加载中',
  '重试加载',
  'emptyMessage',
  'onRetry',
]) {
  if (!source.detailStateShell.includes(requiredToken)) {
    violations.push(`interview-detail-state-shell.tsx must keep detail state token "${requiredToken}".`);
  }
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
    ['interview-agenda-panel.tsx', source.agendaPanel],
    ['interview-detail-state-shell.tsx', source.detailStateShell],
    ['interview-detail-sections.tsx', source.detailSections],
    ['interview-timeline-panel.tsx', source.timelinePanel],
    ['interview-status-panel.tsx', source.statusPanel],
    ['interview-action-row.tsx', source.actionRow],
    ['interview-mock.ts', source.mock],
  ]) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not expose forbidden interview/resume/platform status token "${forbiddenToken}".`);
    }
  }
}

for (const forbiddenEngineeringToken of [
  'API',
  '接口',
  'DTO',
  'fallback',
  'mock',
  '字段缺口',
]) {
  for (const [name, content] of [
    ['interviews-management-board.tsx', source.board],
    ['interview-agenda-panel.tsx', source.agendaPanel],
    ['interview-detail-state-shell.tsx', source.detailStateShell],
    ['interview-detail-sections.tsx', source.detailSections],
    ['interview-timeline-panel.tsx', source.timelinePanel],
  ]) {
    if (content.includes(forbiddenEngineeringToken)) {
      violations.push(`${name} must not expose engineering copy token "${forbiddenEngineeringToken}" in interview user-facing text.`);
    }
  }
}

if (!source.actions.includes('actionExecuted: false')) {
  violations.push('interview-actions.ts must keep no-pseudo-success feedback when action API is not enabled.');
}

if (source.board.includes('fetch(') || source.agendaPanel.includes('fetch(') || source.detailStateShell.includes('fetch(')) {
  violations.push('interview page/agenda/detail-state components must not directly fetch APIs.');
}

if (violations.length > 0) {
  console.error('Enterprise interview agenda/state shell guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise interview agenda/state shell guard passed.');
