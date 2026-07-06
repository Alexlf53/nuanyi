import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { InterviewStatus } from '@nuanyi/shared-kernel';
import {
  listAdminInterviews,
} from './interview-module-api';

const projectRoot = process.cwd();

const sourceFiles = {
  shell: 'src/features/admin-shell.tsx',
  routeMatrixGuard: 'src/features/admin-shell.route-matrix.typecheck.ts',
  route: 'src/app/interviews/page.tsx',
  index: 'src/features/platform-pages/index.ts',
  page: 'src/features/platform-pages/interviews/interviews-page.tsx',
  api: 'src/features/platform-pages/interviews/interview-module-api.ts',
  logsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  configsPage: 'src/features/platform-pages/settings/configs-page.tsx',
  riskPage: 'src/features/platform-pages/risk/risk-page.tsx',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

const requiredInterviewRoutes = [
  ['shell route', sources.shell, "path: '/interviews'"],
  ['shell title', sources.shell, "title: '面试管理'"],
  ['shell menu icon', sources.shell, 'ScheduleOutlined'],
  ['route matrix', sources.routeMatrixGuard, "'/interviews'"],
  ['app route shell', sources.route, 'AdminShell'],
  ['app route page', sources.route, 'InterviewsPage'],
  ['platform export', sources.index, 'InterviewsPage'],
] as const;

requiredInterviewRoutes.forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must expose the admin interview route seam: ${requiredToken}`);
  }
});

[
  ['page consumes adapter seam', sources.page, 'listAdminInterviews'],
  ['page consumes status badge', sources.page, 'AdminStatusBadge'],
  ['page consumes action view model', sources.page, 'row.actionViewModel.disabledReason'],
  ['page consumes filter options', sources.page, 'filterOptions.statuses'],
  ['page consumes group summary', sources.page, 'groupSummary.map'],
  ['page consumes delivery summary', sources.page, 'selectedDetail.deliverySummary.applicationStatusLabel'],
  ['page consumes material summary', sources.page, 'selectedDetail.candidateMaterialSummary.resumeSnapshotLabel'],
  ['page consumes accessibility summary', sources.page, 'selectedDetail.accessibilitySummary.needs'],
  ['page detail drawer', sources.page, 'Drawer'],
  ['page no fake action success copy', sources.page, '真实 action result 未稳定前不执行动作、不刷新列表、不展示成功提示'],
  ['adapter uses shared interview status', sources.api, 'InterviewStatus.PendingConfirmation'],
  ['adapter uses shared status meta', sources.api, 'interviewStatusMeta'],
  ['adapter builds safe action result', sources.api, 'buildAdminRealActionResultViewModel'],
  ['adapter exposes audit evidence summary seam', sources.api, 'auditEvidenceSummary'],
  ['adapter exposes operation filters', sources.api, 'filterOptions'],
  ['adapter exposes operation group summary', sources.api, 'groupSummary'],
  ['adapter exposes delivery summary', sources.api, 'deliverySummary'],
  ['adapter exposes material summary', sources.api, 'candidateMaterialSummary'],
  ['adapter exposes accessibility summary', sources.api, 'accessibilitySummary'],
  ['adapter keeps fixture in seam', sources.api, 'devFixtureRows'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep interview module foundation boundary: ${requiredToken}`);
  }
});

[
  'devFixtureRows',
  'InterviewStatus.',
  'interviewStatusMeta',
  'buildAdminRealActionResultViewModel',
].forEach((adapterOnlyToken) => {
  if (sources.page.includes(adapterOnlyToken)) {
    throw new Error(`Interview page must not scatter adapter fixture/status machinery: ${adapterOnlyToken}`);
  }
});

[
  'diagnostics',
  'policySource',
  'permissionSource',
  'realPermissionSource',
  'dataScope',
  'reviewerScope',
  'runtimeEnforced',
  'productionReady',
  'statusCode',
  'raw backend',
  'rawBackendError',
  'permissions.includes',
  'session.permissions',
  'roles.includes',
].forEach((forbiddenToken) => {
  if (sources.page.includes(forbiddenToken)) {
    throw new Error(`Interview page must not directly consume raw RBAC/API fields: ${forbiddenToken}`);
  }
});

[
  'message.success',
  'messageApi.success',
  'notification.success',
  'refreshNeeded: true',
  'actionExecuted: true',
].forEach((forbiddenToken) => {
  if (sources.page.includes(forbiddenToken)) {
    throw new Error(`Interview page must not fake action success or refresh: ${forbiddenToken}`);
  }
});

[
  '生产面试闭环已完成',
  '面试生产闭环',
  '面试全量完成',
  'productionReady=true',
].forEach((forbiddenCopy) => {
  [sources.page, sources.logsPage, sources.configsPage, sources.riskPage].forEach((source) => {
    if (source.includes(forbiddenCopy)) {
      throw new Error(`Admin pages must not overstate interview/RBAC production readiness: ${forbiddenCopy}`);
    }
  });
});

[
  ['settings logs page', sources.logsPage, '操作日志只做展示'],
  ['settings logs page', sources.logsPage, '不能反向驱动业务状态'],
  ['settings configs page', sources.configsPage, '配置项和启用状态仅为 UI mock'],
  ['settings configs page', sources.configsPage, '正式系统配置契约后续应由公共底座/API 承接'],
  ['risk page', sources.riskPage, '风控能力后续接入前不伪造验收数据'],
  ['risk page', sources.riskPage, '暂不代表真实风险复核数据'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep production truth boundary while adding interviews: ${requiredToken}`);
  }
});

const allowedActionFields = [
  'actionExecuted',
  'safeMessage',
  'disabledReason',
  'refreshNeeded',
  'auditEvidenceSummary',
  'canCancel',
  'canReschedule',
  'canMarkArrived',
  'canComplete',
  'canRecordResult',
  'canReinvite',
] as const;

allowedActionFields.forEach((field) => {
  if (!sources.api.includes(field)) {
    throw new Error(`Interview action view model must expose safe field: ${field}`);
  }
});

void InterviewStatus.PendingConfirmation;

void listAdminInterviews;
