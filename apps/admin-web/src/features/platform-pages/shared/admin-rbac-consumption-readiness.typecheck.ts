import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS,
  ADMIN_PERMISSION_FACADE_DEFAULT,
  ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS,
} from './admin-permission-facade';

const projectRoot = process.cwd();

const pageSourceFiles = {
  companyAuditPage: 'src/features/platform-pages/audit/audit-page.tsx',
  companyAuditTable: 'src/features/platform-pages/audit/company-audit-table.tsx',
  companyDetailDrawer: 'src/features/platform-pages/audit/company-detail-drawer.tsx',
  jobAuditPage: 'src/features/platform-pages/audit/job-audit-page.tsx',
  jobAuditTable: 'src/features/platform-pages/audit/job-audit-table.tsx',
  disabilityAuditPage: 'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadActionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  leadActionDialogs: 'src/features/platform-pages/leads/lead-pool-action-dialogs.tsx',
  settingsRolesPage: 'src/features/platform-pages/settings/roles-page.tsx',
  settingsLogsPage: 'src/features/platform-pages/settings/logs-page.tsx',
  settingsConfigsPage: 'src/features/platform-pages/settings/configs-page.tsx',
} as const;

const supportSourceFiles = {
  permissionFacade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  companyPolicy: 'src/features/platform-pages/audit/audit.model.tsx',
  jobPolicy: 'src/features/platform-pages/audit/job-audit-api.ts',
  disabilityPolicy: 'src/features/platform-pages/audit/disability-certification-audit-policy.ts',
  leadMeta: 'src/features/platform-pages/leads/lead-pool-meta.ts',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  adminShell: 'src/features/admin-shell.tsx',
} as const;

const pageSources = Object.fromEntries(
  Object.entries(pageSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof pageSourceFiles, string>;

const auditAndLeadPageSources = {
  companyAuditPage: pageSources.companyAuditPage,
  companyAuditTable: pageSources.companyAuditTable,
  companyDetailDrawer: pageSources.companyDetailDrawer,
  jobAuditPage: pageSources.jobAuditPage,
  jobAuditTable: pageSources.jobAuditTable,
  disabilityAuditPage: pageSources.disabilityAuditPage,
  leadsPage: pageSources.leadsPage,
  leadActionRenderer: pageSources.leadActionRenderer,
  leadActionDialogs: pageSources.leadActionDialogs,
} as const;

const supportSources = Object.fromEntries(
  Object.entries(supportSourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof supportSourceFiles, string>;

const settingsAccountsPagePath = join(projectRoot, 'src/features/platform-pages/settings/accounts-page.tsx');
const settingsAccountsRoutePath = join(projectRoot, 'src/app/settings/accounts/page.tsx');
const settingsAccountsReadinessContract = [
  'account list api',
  'role collection api',
  'enable-disable action',
  'reset-password action',
  'edit account action',
  'button permissions',
  'data scope',
  'safe error copy',
] as const;

if (existsSync(settingsAccountsPagePath) || existsSync(settingsAccountsRoutePath)) {
  throw new Error('Settings accounts route exists; wire it through admin permission facade guard before exposing page actions.');
}

const pageForbiddenPatterns = [
  /role\s*[!=]==/u,
  /roleName\s*[!=]==/u,
  /adminRole\s*[!=]==/u,
  /currentRole/u,
  /currentUserRole/u,
  /session\.permissions/u,
  /session\.roles/u,
  /session\.dataScope/u,
  /permissions\.includes/u,
  /dataScope/u,
  /statusCode/u,
  /error\.status\s*===\s*401/u,
  /error\.status\s*===\s*403/u,
  /diagnostics\.permissions/u,
  /diagnostics\.roles/u,
  /diagnostics\.dataScope/u,
  /diagnostics\.internalRoleMap/u,
  /diagnostics\.runtimeEnforcedCounts/u,
  /diagnostics\.gapMatrix/u,
  /diagnostics\.productionReady/u,
  /internalRoleMap/u,
  /runtimeEnforcedCounts/u,
  /gapMatrix/u,
  /productionReady/u,
  /permissionCode/u,
  /PermissionCode/u,
  /PlatformPermissionCode/u,
  /platform:[a-z:-]+/u,
  /AUTH_PERMISSION_DENIED/u,
  /messageApi\.error\(error/u,
  /messageApi\.error\(String\(/u,
  /messageApi\.error\(error\?\.message/u,
  /messageApi\.error\(raw/u,
] as const;

Object.entries(pageSources).forEach(([label, source]) => {
  pageForbiddenPatterns.forEach((pattern) => {
    if (pattern.test(source)) {
      throw new Error(`${label} must not inline RBAC/session/raw backend checks before API contract lands: ${pattern}`);
    }
  });
});

const scopedReadPageForbiddenPatterns = [
  /\bscope\b/u,
  /scopedRead/u,
  /reviewerScope/u,
  /reviewerDataScope/u,
  /dataScope/u,
  /diagnostics/u,
  /runtimeEnforced/u,
  /gapMatrix/u,
  /internalRoleMap/u,
] as const;

Object.entries(auditAndLeadPageSources).forEach(([label, source]) => {
  scopedReadPageForbiddenPatterns.forEach((pattern) => {
    if (pattern.test(source)) {
      throw new Error(`${label} must not consume scoped read/data scope fields or diagnostics in page TSX: ${pattern}`);
    }
  });
});

[
  ['company audit policy', supportSources.companyPolicy, 'canUseAuditReviewPermission(session)'],
  ['job audit policy', supportSources.jobPolicy, 'canUseAuditReviewPermission(session)'],
  ['disability audit policy', supportSources.disabilityPolicy, 'canUseAuditReviewPermission(session)'],
  ['lead action renderer', pageSources.leadActionRenderer, 'canUseLeadActionPermission(action, permissionSession)'],
  ['lead action matrix', supportSources.leadMeta, 'leadPoolActionMatrix'],
  ['lead safe 403 copy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must keep RBAC consumption entrypoint: ${requiredToken}`);
  }
});

if (ADMIN_PERMISSION_FACADE_DEFAULT !== 'allow_when_session_permissions_absent') {
  throw new Error('Admin RBAC readiness must preserve current UI behavior when session permissions are absent.');
}

if (ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS.assign !== PlatformPermissionCode.LeadAssign) {
  throw new Error('Lead assign action must keep shared-kernel LeadAssign readiness entrypoint.');
}

if (ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS.followup !== PlatformPermissionCode.LeadFollow) {
  throw new Error('Lead followup action must keep shared-kernel LeadFollow readiness entrypoint.');
}

if (ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS.view !== PlatformPermissionCode.LeadRead) {
  throw new Error('Lead view action must keep shared-kernel LeadRead readiness entrypoint.');
}

if (ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS.roles.futureWritePermission !== PlatformPermissionCode.RoleWrite) {
  throw new Error('Settings roles readiness must keep shared-kernel RoleWrite entrypoint.');
}

if (ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS.logs.futureReadPermission !== PlatformPermissionCode.OperationLogRead) {
  throw new Error('Settings logs readiness must keep shared-kernel OperationLogRead entrypoint.');
}

if (ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS.configs.futureWritePermission !== null) {
  throw new Error('Settings configs must not invent a local permission code before API/shared-kernel contract lands.');
}

[
  '/audit/disability-certifications',
  '/audit/job-postings',
  '/audit/company-onboarding',
  '/leads',
  '/settings/roles',
].forEach((routePath) => {
  if (!supportSources.adminShell.includes(`path: '${routePath}'`)) {
    throw new Error(`Admin route matrix must keep RBAC readiness target route: ${routePath}`);
  }
});

if (supportSources.adminShell.includes("path: '/settings/accounts'")) {
  throw new Error('Settings accounts must not be exposed before platform account permission/session contract is ready.');
}

settingsAccountsReadinessContract.forEach((requiredCapability) => {
  if (![
    'account list api',
    'role collection api',
    'enable-disable action',
    'reset-password action',
    'edit account action',
    'button permissions',
    'data scope',
    'safe error copy',
  ].includes(requiredCapability)) {
    throw new Error(`Settings accounts readiness contract is missing: ${requiredCapability}`);
  }
});

if (supportSources.permissionFacade.includes("route: '/settings/accounts'")) {
  throw new Error('Settings accounts permission facade entrypoint must wait for shared-kernel/API account contract.');
}

[
  'availableActions',
  'disabledReason',
].forEach((apiActionField) => {
  Object.entries(pageSources).forEach(([label, source]) => {
    if (source.includes(apiActionField)) {
      throw new Error(`${label} must not consume API RBAC action fields before contract lands: ${apiActionField}`);
    }
  });
});

[
  ['company audit policy', supportSources.companyPolicy, 'canApproveCompany('],
  ['company audit policy', supportSources.companyPolicy, 'canRejectCompany('],
  ['job audit policy', supportSources.jobPolicy, 'canApproveJob('],
  ['job audit policy', supportSources.jobPolicy, 'canRejectJob('],
  ['disability audit policy', supportSources.disabilityPolicy, 'getDisabilityCertificationReviewActionState('],
  ['lead action matrix', supportSources.leadMeta, 'leadPoolActionMatrix'],
  ['lead action renderer', pageSources.leadActionRenderer, 'canUseLeadActionPermission(action, permissionSession)'],
  ['lead safe copy policy', supportSources.leadPolicy, 'getSafeLeadPoolActionErrorMessage'],
  ['permission facade', supportSources.permissionFacade, 'canUseAuditReviewPermission'],
  ['permission facade', supportSources.permissionFacade, 'canUseLeadActionPermission'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must remain the adapter/view model/facade action availability boundary: ${requiredToken}`);
  }
});

[
  'availableActions',
  'disabledReason',
  'dataScope',
  'scopedRead',
  'reviewerScope',
  'reviewerDataScope',
].forEach((rbacReadinessField) => {
  Object.entries(auditAndLeadPageSources).forEach(([label, source]) => {
    if (source.includes(rbacReadinessField)) {
      throw new Error(`${label} must not consume API RBAC/scoped read fields before adapter/view model contract lands: ${rbacReadinessField}`);
    }
  });
});

const diagnosticsForbiddenPatterns = [
  /diagnostics\.(permissions|roles|dataScope|internalRoleMap|runtimeEnforcedCounts|gapMatrix|productionReady)/u,
  /session\.(permissions|roles|dataScope)/u,
  /dataScope/u,
  /statusCode/u,
  /error\.status\s*===\s*401/u,
  /error\.status\s*===\s*403/u,
  /internalRoleMap/u,
  /runtimeEnforcedCounts/u,
  /gapMatrix/u,
  /productionReady/u,
  /rawBackendError/u,
  /rawError/u,
] as const;

Object.entries(pageSources).forEach(([label, source]) => {
  diagnosticsForbiddenPatterns.forEach((pattern) => {
    if (pattern.test(source)) {
      throw new Error(`${label} must not consume RBAC/session diagnostics or raw backend details in page TSX: ${pattern}`);
    }
  });
});

[
  ['permission facade', supportSources.permissionFacade, 'permissions?: readonly PlatformPermissionCode[]'],
  ['permission facade', supportSources.permissionFacade, 'dataScope?: string | null'],
  ['permission facade', supportSources.permissionFacade, 'roles?: readonly string[]'],
].forEach(([label, source, requiredToken]) => {
  if (!source.includes(requiredToken)) {
    throw new Error(`${label} must remain the only platform RBAC/session readiness facade for diagnostics-adjacent fields: ${requiredToken}`);
  }
});
