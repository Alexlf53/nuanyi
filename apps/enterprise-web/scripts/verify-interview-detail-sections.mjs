import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
  board: 'src/features/enterprise-pages/interviews-management-board.tsx',
  detailSections: 'src/features/enterprise-pages/interviews/interview-detail-sections.tsx',
  agendaPanel: 'src/features/enterprise-pages/interviews/interview-agenda-panel.tsx',
  detailStateShell: 'src/features/enterprise-pages/interviews/interview-detail-state-shell.tsx',
  timelinePanel: 'src/features/enterprise-pages/interviews/interview-timeline-panel.tsx',
  statusPanel: 'src/features/enterprise-pages/interviews/interview-status-panel.tsx',
  actionRow: 'src/features/enterprise-pages/interviews/interview-action-row.tsx',
  actions: 'src/features/enterprise-pages/interviews/interview-actions.ts',
  policy: 'src/features/enterprise-pages/interviews/interview-policy.ts',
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
  'InterviewDetailSections',
  'InterviewDetailStateShell',
  'InterviewStatusPanel',
  'renderInterviewActionButtons',
]) {
  if (!source.board.includes(requiredToken)) {
    violations.push(`interviews-management-board.tsx must compose drawer through "${requiredToken}".`);
  }
}

for (const forbiddenToken of ['InterviewTimelinePanel', 'InterviewAgendaPanel', '面试日程']) {
  if (source.board.includes(forbiddenToken)) {
    violations.push(`interviews-management-board.tsx must not retain removed interview layout token "${forbiddenToken}".`);
  }
}

if (source.board.includes('<Descriptions') || source.board.includes('<Timeline')) {
  violations.push('interviews-management-board.tsx must not own detail Descriptions/Timeline markup after detail section extraction.');
}

for (const requiredToken of [
  'export function InterviewDetailSections',
  'function InterviewCandidateSection',
  'function InterviewScheduleSection',
  'function InterviewFollowUpSection',
  'InterviewStatusPanel',
  'InterviewTimelinePanel',
  'getInterviewMethodLabel',
  'reinviteFormGapPolicy.summary',
]) {
  if (!source.detailSections.includes(requiredToken)) {
    violations.push(`interview-detail-sections.tsx must keep detail section token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export function InterviewTimelinePanel',
  'export function buildInterviewTimelineItems',
  'getInterviewStatusPresentation',
  '<Timeline',
]) {
  if (!source.timelinePanel.includes(requiredToken)) {
    violations.push(`interview-timeline-panel.tsx must keep timeline token "${requiredToken}".`);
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
    ['interview-detail-sections.tsx', source.detailSections],
    ['interview-agenda-panel.tsx', source.agendaPanel],
    ['interview-detail-state-shell.tsx', source.detailStateShell],
    ['interview-timeline-panel.tsx', source.timelinePanel],
    ['interview-status-panel.tsx', source.statusPanel],
    ['interview-action-row.tsx', source.actionRow],
    ['interview-policy.ts', source.policy],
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
    ['interview-detail-sections.tsx', source.detailSections],
    ['interview-agenda-panel.tsx', source.agendaPanel],
    ['interview-detail-state-shell.tsx', source.detailStateShell],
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

if (source.board.includes('fetch(') || source.detailSections.includes('fetch(') || source.timelinePanel.includes('fetch(')) {
  violations.push('interview page/detail components must not directly fetch APIs.');
}

if (violations.length > 0) {
  console.error('Enterprise interview detail sections guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise interview detail sections guard passed.');
