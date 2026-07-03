import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();
const repoRoot = path.resolve(workspaceRoot, '../..');

const files = {
  packageJson: 'package.json',
  handoff: path.relative(workspaceRoot, path.join(repoRoot, 'docs/tasks/enterprise-web/task-handoff.md')),
  globals: 'src/app/globals.css',
  applicationsBoard: 'src/features/enterprise-pages/applications-management-board.tsx',
  applicationsConfig: 'src/features/enterprise-pages/applications-management-board.config.tsx',
  actionRow: 'src/features/enterprise-pages/applications/application-action-row.tsx',
  deliveryActions: 'src/features/enterprise-pages/applications/delivery-actions.ts',
  deliveryPolicy: 'src/features/enterprise-pages/applications/delivery-policy.ts',
};

const source = Object.fromEntries(
  Object.entries(files).map(([key, relativePath]) => [
    key,
    fs.readFileSync(path.join(workspaceRoot, relativePath), 'utf8'),
  ]),
);

const violations = [];

for (const requiredToken of [
  'verify-application-action-row.mjs',
  'verify-resume-jobs-acceptance.mjs',
  'verify-final-acceptance-smoke.mjs',
]) {
  if (!source.packageJson.includes(requiredToken)) {
    violations.push(`package.json lint must include application action guard token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'ENTERPRISE-APPLICATION-ACTION-ROW-01',
  'ENTERPRISE-APPLICATION-ACTION-GUARD-01',
  'ENTERPRISE-APPLICATION-ACTION-HANDOFF-01',
  'ApplicationActionRow',
  'applications/application-action-row.tsx',
  '/applications',
  'ENTERPRISE-ADDRESS-SALARY-COMPONENT-01',
]) {
  if (!source.handoff.includes(requiredToken)) {
    violations.push(`task-handoff.md must record application action handoff token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'export interface ApplicationActionRowItem',
  'export function buildApplicationActionRowItems',
  'export function ApplicationActionRow',
  'enterprise-delivery-action-row',
  'enterprise-delivery-drawer-actions',
  '<Tooltip',
  'danger={action.danger}',
  'loading={action.loading}',
  'disabled={action.disabled}',
  "markNotSuitableList: '不合适'",
  "markNotSuitableDetail: '标记不合适'",
  "inviteList: '邀约'",
  "inviteDetail: '邀约面试'",
  "openDetail: '查看简历'",
]) {
  if (!source.actionRow.includes(requiredToken)) {
    violations.push(`application-action-row.tsx must keep action row token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'ApplicationActionRow',
  'buildApplicationActionRowItems',
  'isDeliveryActionBusy(input.runningActionKey, deliveryId, actionType)',
  "fixed: 'right'",
]) {
  if (!source.applicationsConfig.includes(requiredToken)) {
    violations.push(`applications-management-board.config.tsx must use ApplicationActionRow token "${requiredToken}".`);
  }
}

const actionColumn = source.applicationsConfig.slice(
  source.applicationsConfig.indexOf("key: 'actions'"),
  source.applicationsConfig.indexOf('export function renderApplicationsTableEmpty'),
);

if (actionColumn.includes('icon={<')) {
  violations.push('applications action column must keep buttons text-only.');
}

if (actionColumn.includes('<Button') || actionColumn.includes('<Tooltip')) {
  violations.push('applications action column must not inline action buttons/tooltips after ApplicationActionRow extraction.');
}

for (const requiredToken of [
  'runningActionKey',
  'setRunningActionKey(actionKey)',
  'setRunningActionKey(undefined)',
  'if (feedback.actionExecuted)',
]) {
  if (!source.applicationsBoard.includes(requiredToken)) {
    violations.push(`applications-management-board.tsx must keep action freeze/execution token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'actionExecuted: false',
  'deliveryActionPrepareOnlyMessageMap',
  'deliveryActionRuntimeUnavailableMessageMap',
  'NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED',
]) {
  if (!source.deliveryActions.includes(requiredToken)) {
    violations.push(`delivery-actions.ts must keep no-pseudo-success token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  "[ApplicationStatus.Submitted]: { label: applicationStatusMeta[ApplicationStatus.Submitted].label, color: '#8c8c8c' }",
  "[ApplicationStatus.Viewed]: { label: applicationStatusMeta[ApplicationStatus.Viewed].label, color: '#1677ff' }",
  "[ApplicationStatus.SuitablePendingInvite]: { label: applicationStatusMeta[ApplicationStatus.SuitablePendingInvite].label, color: '#389e0d' }",
  "[ApplicationStatus.NotSuitable]: { label: applicationStatusMeta[ApplicationStatus.NotSuitable].label, color: '#cf1322' }",
]) {
  if (!source.deliveryPolicy.includes(requiredToken)) {
    violations.push(`delivery-policy.ts must keep resume status color token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'enterprise-delivery-action-row',
  '.enterprise-delivery-action-row .ant-btn-link',
  '.enterprise-delivery-action-row .ant-btn-dangerous:not(:disabled)',
  '.enterprise-delivery-drawer-actions .ant-btn-dangerous:not(:disabled)',
]) {
  if (!source.globals.includes(requiredToken)) {
    violations.push(`globals.css must keep application action style token "${requiredToken}".`);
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
  'ContinueProcessing',
  '继续处理中',
  'no_show',
  '爽约',
  '已爽约',
]) {
  for (const [name, content] of [
    ['applications-management-board.tsx', source.applicationsBoard],
    ['applications-management-board.config.tsx', source.applicationsConfig],
    ['application-action-row.tsx', source.actionRow],
  ]) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not expose forbidden application action token "${forbiddenToken}".`);
    }
  }
}

if (violations.length > 0) {
  console.error('Enterprise application action row guard violations found:');
  for (const violation of violations) {
    console.error(`- ${violation}`);
  }
  process.exit(1);
}

console.log('Enterprise application action row guard passed.');
