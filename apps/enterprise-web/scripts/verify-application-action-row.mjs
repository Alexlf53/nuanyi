import fs from 'node:fs';
import path from 'node:path';

const workspaceRoot = process.cwd();

const files = {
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

if (source.actionRow.includes('label: applicationActionRowLabels.cancelDetail')) {
  violations.push('详情操作不得保留取消投递入口');
}
if (source.actionRow.includes('markViewedDetail')) {
  violations.push('详情操作不得保留标记已查看入口');
}
if (!source.applicationsBoard.includes("prepareEnterpriseDeliveryAction(record, 'mark_viewed'")) {
  violations.push('打开简历详情必须通过真实接口触发已查看动作');
}

for (const requiredToken of [
  'export interface ApplicationActionRowItem',
  'export function buildApplicationActionRowItems',
  'export function ApplicationActionRow',
  'enterprise-delivery-action-row',
  'enterprise-delivery-drawer-footer-actions',
  '<Tooltip',
  'danger={action.danger}',
  'loading={action.loading}',
  'disabled={action.disabled}',
  "markNotSuitableList: '不合适'",
  "markNotSuitableDetail: '不合适'",
  "inviteList: '邀约'",
  "inviteDetail: '邀约面试'",
  "openDetail: '查看简历'",
]) {
  if (!source.actionRow.includes(requiredToken)) {
    violations.push(`application-action-row.tsx must keep action row token "${requiredToken}".`);
  }
}

const drawerActionSource = source.actionRow.slice(source.actionRow.lastIndexOf('actions.push('));
const drawerActionOrder = ['markNotSuitablePermission', 'inviteInterviewPermission'];

if (drawerActionOrder.some((token, index) => drawerActionSource.indexOf(token) > drawerActionSource.indexOf(drawerActionOrder[index + 1] ?? token))) {
  violations.push('详情操作必须按不合适、邀约面试排序。');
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
  'if (!feedback.ok)',
]) {
  if (!source.applicationsBoard.includes(requiredToken)) {
    violations.push(`applications-management-board.tsx must keep action freeze/execution token "${requiredToken}".`);
  }
}

for (const requiredToken of [
  'actionExecuted: false',
]) {
  if (!source.deliveryActions.includes(requiredToken)) {
    violations.push(`delivery-actions.ts must keep no-pseudo-success token "${requiredToken}".`);
  }
}

for (const forbiddenToken of ['deliveryActionPrepareOnlyMessageMap', 'deliveryActionRuntimeUnavailableMessageMap', 'NEXT_PUBLIC_ENTERPRISE_APPLICATION_ACTIONS_ENABLED', 'delivery-mock']) {
  if (source.deliveryActions.includes(forbiddenToken)) {
    violations.push(`delivery-actions.ts must not retain runtime mock or env-gated action paths "${forbiddenToken}".`);
  }
}

for (const requiredToken of [
  "[ApplicationStatus.Submitted]: { label: applicationStatusMeta[ApplicationStatus.Submitted].label, color: '#8c8c8c' }",
  "[ApplicationStatus.Viewed]: { label: applicationStatusMeta[ApplicationStatus.Viewed].label, color: '#1677ff' }",
  "[ApplicationStatus.NotSuitable]: { label: applicationStatusMeta[ApplicationStatus.NotSuitable].label, color: '#cf1322' }",
]) {
  if (!source.deliveryPolicy.includes(requiredToken)) {
    violations.push(`delivery-policy.ts must keep resume status color token "${requiredToken}".`);
  }
}

for (const forbiddenToken of ['mark_suitable', 'SuitablePendingInvite', '待定', '合适待邀约']) {
  for (const [name, content] of Object.entries(source)) {
    if (content.includes(forbiddenToken)) {
      violations.push(`${name} must not retain deprecated application action token "${forbiddenToken}".`);
    }
  }
}

for (const requiredToken of [
  'enterprise-delivery-action-row',
  '.enterprise-delivery-action-row .ant-btn-link',
  '.enterprise-delivery-action-row .ant-btn-dangerous:not(:disabled)',
  '.enterprise-delivery-drawer-footer-actions .ant-btn-dangerous:not(:disabled)',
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
