import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const sourceFiles = {
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyAuditTable: 'src/features/platform-pages/audit/company-audit-table.tsx',
  companyDetailDrawer: 'src/features/platform-pages/audit/company-detail-drawer.tsx',
  companyAuditLogDrawer: 'src/features/platform-pages/audit/company-audit-log-drawer.tsx',
  companyPolicy: 'src/features/platform-pages/audit/audit.model.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  jobAuditLogDrawer: 'src/features/platform-pages/audit/job-audit-log-drawer.tsx',
  jobPolicy: 'src/features/platform-pages/audit/job-audit-api.ts',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  permissionFacade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  auditReviewFooter: 'src/features/platform-pages/shared/audit-review-footer.tsx',
  adminTableActionRow: 'src/features/platform-pages/shared/admin-table-action-row.tsx',
  reviewLogDrawer: 'src/features/platform-pages/shared/review-log-drawer.tsx',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

function assertIncludes(label: string, source: string, requiredToken: string) {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep pre-RBAC audit smoke boundary: ${requiredToken}`);
  }
}

function assertActionRow(label: string, source: string, tokens: string[]) {
  assertIncludes(label, source, '<AdminTableActionRow>');
  assertIncludes(label, source, '<AdminTableActionButton');

  tokens.forEach((token) => assertIncludes(label, source, token));

  if (source.includes('icon=')) {
    throw new Error(`${label} table review actions must not render icons before RBAC wiring.`);
  }

  if (/<Button[\s\S]*type="link"/u.test(source) || /<Link[\s\S]*href=/u.test(source)) {
    throw new Error(`${label} table review actions must stay on AdminTableActionButton, not inline links.`);
  }
}

function assertDrawerFooter(label: string, source: string, tokens: string[]) {
  assertIncludes(label, source, 'AuditReviewFooter');

  tokens.forEach((token) => assertIncludes(label, source, token));

  if (source.includes('<Space className="admin-detail-footer"')) {
    throw new Error(`${label} must not inline drawer footer actions before RBAC wiring.`);
  }
}

assertActionRow('company onboarding audit table', sources.companyAuditTable, [
  'onLog(record)',
  'canApproveCompany(record.status)',
  'canRejectCompany(record.status)',
  'onApprove(record)',
  'onReject(record.key)',
]);
assertDrawerFooter('company onboarding detail drawer', sources.companyDetailDrawer, [
  'disabled: !canApproveCompany(company.status)',
  'disabled: !canRejectCompany(company.status)',
  'onClick: () => onApprove(company)',
  'onClick: () => onReject(company.key)',
]);
assertIncludes('company onboarding audit page', sources.companyAuditPage, '<CompanyAuditLogDrawer');
assertIncludes('company onboarding audit page', sources.companyAuditPage, 'void viewCompanyLogs(company.key)');
assertIncludes('company onboarding log drawer', sources.companyAuditLogDrawer, 'ReviewLogDrawer');
assertIncludes('company onboarding policy', sources.companyPolicy, 'canUseAuditReviewPermission(session)');

assertActionRow('job posting audit table', sources.jobAuditTable, [
  'onLog(record)',
  'canApproveJob(record.auditStatus)',
  'canRejectJob(record.auditStatus)',
  'onApprove(record)',
  'onReject(record.auditTaskId)',
]);
assertDrawerFooter('job posting detail drawer', sources.jobAuditPage, [
  'disabled: Boolean(reviewingJobAuditTaskId) || !canApproveJob(detail.auditStatus)',
  'disabled: Boolean(reviewingJobAuditTaskId) || !canRejectJob(detail.auditStatus)',
  'onClick: () => openApproveConfirm(detail)',
  'setRejectingJob(detail)',
]);
assertIncludes('job posting audit page', sources.jobAuditPage, '<JobAuditLogDrawer');
assertIncludes('job posting audit page', sources.jobAuditPage, 'jobAuditApi.logDetail');
assertIncludes('job posting log drawer', sources.jobAuditLogDrawer, 'ReviewLogDrawer');
assertIncludes('job posting policy', sources.jobPolicy, 'canUseAuditReviewPermission(session)');

assertActionRow('disability certification audit table', sources.disabilityAuditPage, [
  'openLog(row)',
  'getDisabilityCertificationReviewActionState(row, reviewingCertificationId)',
  'runReviewAction(row, \'approve\')',
  'runReviewAction(row, \'reject\')',
]);
assertDrawerFooter('disability certification detail drawer', sources.disabilityAuditPage, [
  'disabled: detailActionState.disabled',
  'loading: detailActionState.loading',
  'runReviewAction(detail, \'approve\')',
  'runReviewAction(detail, \'reject\')',
]);
assertIncludes('disability certification audit page', sources.disabilityAuditPage, '<ReviewLogDrawer');
assertIncludes('disability certification audit page', sources.disabilityAuditPage, 'disabilityCertificationAuditApi.logDetail');
assertIncludes('disability certification policy', sources.disabilityPolicy, 'canUseAuditReviewPermission(session)');
assertIncludes('admin permission facade', sources.permissionFacade, 'PlatformPermissionCode.AuditReview');

[
  ['AuditReviewFooter', sources.auditReviewFooter, ['disabled={action.disabled}', 'loading={action.loading}', 'danger={action.danger}']],
  ['AdminTableActionButton', sources.adminTableActionRow, ['disabled={disabled}', 'loading={loading}', 'danger={danger}']],
  ['ReviewLogDrawer', sources.reviewLogDrawer, ['errorMessage', 'loading', 'onPageChange']],
].forEach(([label, source, tokens]) => {
  (tokens as string[]).forEach((token) => assertIncludes(label as string, source as string, token));
});

const guardedAuditSources = {
  companyAuditPage: sources.companyAuditPage,
  companyAuditTable: sources.companyAuditTable,
  companyDetailDrawer: sources.companyDetailDrawer,
  companyAuditLogDrawer: sources.companyAuditLogDrawer,
  jobAuditPage: sources.jobAuditPage,
  jobAuditTable: sources.jobAuditTable,
  jobAuditLogDrawer: sources.jobAuditLogDrawer,
  disabilityAuditPage: sources.disabilityAuditPage,
} as const;

[
  /role\s*[!=]==/u,
  /roleName\s*[!=]==/u,
  /adminRole\s*[!=]==/u,
  /accountName\s*[!=]==/u,
  /currentRole/u,
  /currentUserRole/u,
  /hasPermission\s*\(/u,
  /permissions\.includes/u,
  /permissionCode/u,
  /PermissionCode/u,
].forEach((forbiddenPattern) => {
  Object.entries(guardedAuditSources).forEach(([key, source]) => {
    if (forbiddenPattern.test(source)) {
      throw new Error(`${key} must not hard-code role/account/permission checks before RBAC wiring: ${forbiddenPattern}`);
    }
  });
});

const auditActionEntrypoints = [
  {
    label: 'company onboarding audit actions',
    pageSources: [sources.companyAuditPage, sources.companyAuditTable, sources.companyDetailDrawer],
    policySource: sources.companyPolicy,
    actionTokens: ['canApproveCompany(', 'canRejectCompany('],
    policyTokens: ['canUseAuditReviewPermission(session)', 'status === AuditStatus.PlatformPending'],
  },
  {
    label: 'job posting audit actions',
    pageSources: [sources.jobAuditPage, sources.jobAuditTable],
    policySource: sources.jobPolicy,
    actionTokens: ['canApproveJob(', 'canRejectJob('],
    policyTokens: ['canUseAuditReviewPermission(session)', 'status === AuditStatus.PlatformPending'],
  },
  {
    label: 'disability certification audit actions',
    pageSources: [sources.disabilityAuditPage],
    policySource: sources.disabilityPolicy,
    actionTokens: ['getDisabilityCertificationReviewActionState('],
    policyTokens: ['canUseAuditReviewPermission(session)', 'isPendingDisabilityCertificationAuditStatus(certification.status)'],
  },
] as const;

auditActionEntrypoints.forEach(({ label, pageSources: actionPageSources, policySource, actionTokens, policyTokens }) => {
  actionTokens.forEach((token) => {
    if (!actionPageSources.some((source) => source.includes(token))) {
      throw new Error(`${label} must keep review button availability behind action helper: ${token}`);
    }
  });

  policyTokens.forEach((token) => assertIncludes(`${label} policy`, policySource, token));
});

[
  'availableActions',
  'disabledReason',
].forEach((futureApiField) => {
  Object.entries(guardedAuditSources).forEach(([key, source]) => {
    if (source.includes(futureApiField)) {
      throw new Error(`${key} must consume future API RBAC fields through adapter/view model, not page TSX: ${futureApiField}`);
    }
  });
});

[
  /session\.permissions/u,
  /permissions\.includes/u,
  /AUTH_PERMISSION_DENIED/u,
  /raw\s*(Error|Message|Backend)/u,
  /messageApi\.error\(error(?:\s*[),])/u,
  /messageApi\.error\(String\(/u,
  /messageApi\.error\(error\?\.message/u,
  /messageApi\.error\(raw/u,
].forEach((forbiddenPattern) => {
  Object.entries(guardedAuditSources).forEach(([key, source]) => {
    if (forbiddenPattern.test(source)) {
      throw new Error(`${key} must not expose permission/session/raw backend errors in audit action UI: ${forbiddenPattern}`);
    }
  });
});
