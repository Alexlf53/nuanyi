import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS,
  canUseLeadActionPermission,
} from '../shared/admin-permission-facade';
import {
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY,
  LEAD_POOL_RBAC_PERMISSION_DENIED_ERROR_CODE,
  LeadPoolApiError,
  getSafeLeadPoolActionErrorMessage,
} from './lead-pool-policy';

const projectRoot = process.cwd();
const sourceFiles = {
  permissionFacade: 'src/features/platform-pages/shared/admin-permission-facade.ts',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  actionRenderer: 'src/features/platform-pages/leads/lead-pool-action-renderer.tsx',
  leadPolicy: 'src/features/platform-pages/leads/lead-pool-policy.ts',
  leadMeta: 'src/features/platform-pages/leads/lead-pool-meta.ts',
  actionDialogs: 'src/features/platform-pages/leads/lead-pool-action-dialogs.tsx',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

if (ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS.assign !== PlatformPermissionCode.LeadAssign) {
  throw new Error('Lead assign action must reuse shared-kernel LeadAssign permission.');
}

if (ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS.reassign !== PlatformPermissionCode.LeadAssign) {
  throw new Error('Lead reassign action must reuse shared-kernel LeadAssign permission.');
}

if (ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS.followup !== PlatformPermissionCode.LeadFollow) {
  throw new Error('Lead followup action must reuse shared-kernel LeadFollow permission.');
}

if (ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS.complete !== PlatformPermissionCode.LeadFollow) {
  throw new Error('Lead complete action must reuse shared-kernel LeadFollow permission until a dedicated complete permission exists.');
}

if (ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS.overrideStatus !== PlatformPermissionCode.ApplicationOverrideStatus) {
  throw new Error('Lead override status action must reuse shared-kernel ApplicationOverrideStatus permission.');
}

if (ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS.view !== PlatformPermissionCode.LeadRead) {
  throw new Error('Lead view action must reuse shared-kernel LeadRead permission.');
}

if (LEAD_POOL_RBAC_PERMISSION_DENIED_ERROR_CODE !== 'AUTH_PERMISSION_DENIED') {
  throw new Error('Lead pool RBAC 403 readiness must track API AUTH_PERMISSION_DENIED.');
}

if (LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY !== '暂无权限执行该操作，请联系管理员') {
  throw new Error('Lead pool RBAC 403 copy must stay user-facing and hide permission/session internals.');
}

if (
  getSafeLeadPoolActionErrorMessage(new LeadPoolApiError('AUTH_PERMISSION_DENIED platform:lead:assign session.permissions', 403)) !==
  LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY
) {
  throw new Error('Lead pool action 403 must degrade to safe Chinese copy without exposing permission code/session details.');
}

[
  ['assign without session', canUseLeadActionPermission('assign')],
  ['reassign without session', canUseLeadActionPermission('reassign')],
  ['followup without session', canUseLeadActionPermission('followup')],
  ['complete without session', canUseLeadActionPermission('complete')],
  ['overrideStatus without session', canUseLeadActionPermission('overrideStatus')],
  ['view without session', canUseLeadActionPermission('view')],
].forEach(([label, allowed]) => {
  if (allowed) {
    throw new Error(`${label} must fail closed when session permissions are absent.`);
  }
});

[
  ['assign denied by follow-only', canUseLeadActionPermission('assign', { permissions: [PlatformPermissionCode.LeadFollow] })],
  ['complete denied by assign-only', canUseLeadActionPermission('complete', { permissions: [PlatformPermissionCode.LeadAssign] })],
  ['overrideStatus denied by follow-only', canUseLeadActionPermission('overrideStatus', { permissions: [PlatformPermissionCode.LeadFollow] })],
  ['view denied by assign-only', canUseLeadActionPermission('view', { permissions: [PlatformPermissionCode.LeadAssign] })],
].forEach(([label, allowed]) => {
  if (allowed) {
    throw new Error(`${label} must be controlled by the shared lead permission facade when permissions exist.`);
  }
});

[
  'ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS',
  'PlatformPermissionCode.LeadAssign',
  'PlatformPermissionCode.LeadFollow',
  'PlatformPermissionCode.ApplicationOverrideStatus',
  'PlatformPermissionCode.LeadRead',
  'canUseLeadActionPermission',
].forEach((requiredToken) => {
  if (!sources.permissionFacade.includes(requiredToken)) {
    throw new Error(`Lead RBAC readiness must stay in permission facade: ${requiredToken}`);
  }
});

[
  'canUseLeadActionPermission(action, permissionSession)',
  'permissionSession?: AdminPermissionSession | null',
  'const visibleActions = leadPoolActionMatrix[row.leadStatus].filter',
  'AdminTableActionButton',
].forEach((requiredToken) => {
  if (!sources.actionRenderer.includes(requiredToken)) {
    throw new Error(`Lead action renderer must keep action permission entrypoint without changing page behavior: ${requiredToken}`);
  }
});

if (!sources.actionRenderer.includes("if (action === 'overrideStatus')")) {
  throw new Error('Lead action renderer must render overrideStatus independently from complete.');
}

[
  "assign' | 'reassign' | 'followup' | 'complete' | 'overrideStatus' | 'view'",
  'leadPoolActionMatrix',
  "pending_assignment: ['assign', 'overrideStatus', 'view']",
  "pending_follow: ['reassign', 'followup', 'overrideStatus', 'view']",
  "following: ['followup', 'complete', 'overrideStatus', 'view']",
  "completed: ['overrideStatus', 'view']",
].forEach((requiredToken) => {
  if (!sources.leadMeta.includes(requiredToken)) {
    throw new Error(`Lead action business-state matrix must stay in lead-pool-meta: ${requiredToken}`);
  }
});

[
  'LEAD_POOL_RBAC_PERMISSION_DENIED_ERROR_CODE',
  'LEAD_POOL_RBAC_FORBIDDEN_ACTION_COPY',
  'error.status === 403',
  '暂无权限执行该操作，请联系管理员',
].forEach((requiredToken) => {
  if (!sources.leadPolicy.includes(requiredToken)) {
    throw new Error(`Lead pool 403 permission readiness must stay in policy/error adapter: ${requiredToken}`);
  }
});

[
  'messageApi.error(getSafeLeadPoolActionErrorMessage(error))',
  'const submitAssign = async',
  'const submitFollowup = async',
  'const submitComplete = async',
  'const submitOverrideStatus = async',
  'leadPoolApi.assign',
  'leadPoolApi.followup',
  'leadPoolApi.complete',
  'leadPoolApi.overrideStatus',
].forEach((requiredToken) => {
  if (!sources.leadsPage.includes(requiredToken)) {
    throw new Error(`Lead pool write actions must keep safe error handling in the page orchestrator: ${requiredToken}`);
  }
});

[
  'messageApi.error(error)',
  'messageApi.error(String(',
  'messageApi.error(error?.message',
  'messageApi.error((error',
  'messageApi.error(raw',
].forEach((forbiddenToken) => {
  if (sources.leadsPage.includes(forbiddenToken)) {
    throw new Error(`Lead pool write actions must not toast raw backend errors: ${forbiddenToken}`);
  }
});

[
  'useAdminRbacVisibility',
  'Object.values(PlatformPermissionCode).filter(canAccess)',
  'permissionSession={permissionSession}',
].forEach((requiredToken) => {
  if (!sources.leadsPage.includes(requiredToken)) {
    throw new Error(`Lead page must derive action permissions from the RBAC visibility source: ${requiredToken}`);
  }
});

[
  ['leads page', sources.leadsPage],
  ['lead action renderer', sources.actionRenderer],
  ['lead action dialogs', sources.actionDialogs],
].forEach(([label, source]) => {
  [
    'hasPlatformPermission',
    'permissions.includes',
    'session.permissions',
    'permissionCode',
    'roleName',
    'adminRole',
    'accountName',
    'currentUserRole',
  ].forEach((forbiddenToken) => {
    if ((source as string).includes(forbiddenToken)) {
      throw new Error(`${label} must not bypass the lead permission facade: ${forbiddenToken}`);
    }
  });
});
