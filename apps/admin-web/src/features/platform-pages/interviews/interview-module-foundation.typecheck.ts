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
  mapper: 'src/features/platform-pages/interviews/interview-admin-mapper.ts',
  logsPage: 'src/features/platform-pages/settings/logs-page.tsx',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

function assertContains(label: string, source: string, requiredToken: string): void {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep interview module foundation boundary: ${requiredToken}`);
  }
}

function assertNotContains(label: string, source: string, forbiddenToken: string): void {
  if (source.includes(forbiddenToken)) {
    throw new Error(`${label} must not include forbidden token: ${forbiddenToken}`);
  }
}

const requiredInterviewRoutes = [
  ['shell route', sources.shell, "path: '/interviews'"],
  ['shell title', sources.shell, "title: '面试记录池'"],
  ['shell bookmark route', sources.shell, 'menu: null'],
  ['route matrix', sources.routeMatrixGuard, "'/interviews'"],
  ['app route page', sources.route, 'InterviewsPage'],
  ['platform export', sources.index, 'InterviewsPage'],
] as const;

requiredInterviewRoutes.forEach(([label, source, requiredToken]) => {
  assertContains(`${label} must expose the admin interview route seam`, source, requiredToken);
});

[
  ['page consumes adapter seam', sources.page, 'listAdminInterviews'],
  ['page consumes status badge', sources.page, 'AdminStatusBadge'],
  ['page consumes action view model', sources.page, 'selectedDetail.actionViewModel.disabledReason'],
  ['page consumes filter options', sources.page, 'filterOptions.statuses'],
  ['page consumes group summary', sources.page, 'groupSummary.map'],
  ['page consumes detail field config', sources.page, 'detailFieldSections.map'],
  ['page consumes detail helper', sources.page, 'getInterviewDetailValue'],
  ['page consumes detail summary title', sources.page, 'detailSummaryTitle'],
  ['page consumes follow records', sources.page, 'selectedDetail.followRecords'],
  ['page consumes accessibility summary', sources.page, 'selectedDetail.accessibilitySummary.needs'],
  ['page detail drawer', sources.page, 'Drawer'],
  ['adapter uses shared interview status', sources.mapper, 'InterviewStatus.PendingConfirmation'],
  ['adapter uses shared status meta', sources.mapper, 'interviewStatusMeta'],
  ['adapter builds safe action result', sources.mapper, 'buildAdminRealActionResultViewModel'],
  ['adapter keeps readiness copy centralized', sources.mapper, 'INTERVIEW_READINESS_MESSAGE'],
  ['adapter keeps pending label helper', sources.mapper, 'buildPendingApiLabel'],
  ['adapter keeps row mapper in seam', sources.mapper, 'toInterviewRowViewModel'],
  ['adapter exposes audit evidence summary seam', sources.mapper, 'auditEvidenceSummary'],
  ['adapter exposes operation filters', sources.mapper, 'filterOptions'],
  ['adapter exposes operation group summary', sources.mapper, 'groupSummary'],
  ['adapter exposes delivery summary', sources.mapper, 'deliverySummary'],
  ['adapter exposes material summary', sources.mapper, 'candidateMaterialSummary'],
  ['adapter exposes accessibility summary', sources.mapper, 'accessibilitySummary'],
].forEach(([label, source, requiredToken]) => {
  assertContains(label, source, requiredToken);
});

[
  'devFixtureRows',
  'interviewStatusMeta',
  'buildAdminRealActionResultViewModel',
].forEach((adapterOnlyToken) => {
  assertNotContains('Interview page', sources.page, adapterOnlyToken);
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
  assertNotContains('Interview page', sources.page, forbiddenToken);
});

[
  '生产面试闭环已完成',
  '面试生产闭环',
  '面试全量完成',
  'productionReady=true',
].forEach((forbiddenCopy) => {
  [sources.page, sources.logsPage].forEach((source) => {
    assertNotContains('Admin pages', source, forbiddenCopy);
  });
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
  assertContains('Interview action view model', sources.mapper, field);
});

void InterviewStatus.PendingConfirmation;

void listAdminInterviews;
