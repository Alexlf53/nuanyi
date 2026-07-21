import { PlatformPermissionCode } from '@nuanyi/shared-kernel';

export type AdminPermissionSession = {
  dataScope?: string | null;
  permissions?: readonly PlatformPermissionCode[];
  roles?: readonly string[];
};

export const ADMIN_PERMISSION_FACADE_DEFAULT = 'deny_when_session_permissions_absent' as const;

let activePermissionSession: AdminPermissionSession | null = null;

export function setAdminPermissionSession(session: AdminPermissionSession | null) {
  activePermissionSession = session;
}

export function hasPlatformPermission(
  session: AdminPermissionSession | null | undefined,
  requiredPermission: PlatformPermissionCode,
) {
  const effectiveSession = session === undefined ? activePermissionSession : session;
  return Boolean(effectiveSession?.permissions?.includes(requiredPermission));
}

export function canUseAuditReviewPermission(session?: AdminPermissionSession | null) {
  return hasPlatformPermission(session, PlatformPermissionCode.AuditReview);
}

export type AdminLeadActionPermissionKey = 'assign' | 'reassign' | 'followup' | 'complete' | 'overrideStatus' | 'view';

export const ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS = {
  assign: PlatformPermissionCode.LeadAssign,
  reassign: PlatformPermissionCode.LeadAssign,
  followup: PlatformPermissionCode.LeadFollow,
  complete: PlatformPermissionCode.LeadFollow,
  overrideStatus: PlatformPermissionCode.ApplicationOverrideStatus,
  view: PlatformPermissionCode.LeadRead,
} as const satisfies Record<AdminLeadActionPermissionKey, PlatformPermissionCode>;

export function canUseLeadActionPermission(
  action: AdminLeadActionPermissionKey,
  session?: AdminPermissionSession | null,
) {
  return hasPlatformPermission(session, ADMIN_LEAD_ACTION_PERMISSION_ENTRYPOINTS[action]);
}

export const ADMIN_SETTINGS_PERMISSION_ENTRYPOINTS = {
  roles: {
    route: '/settings/roles',
    futureWritePermission: PlatformPermissionCode.RoleWrite,
  },
  logs: {
    route: '/settings/logs',
    futureReadPermission: PlatformPermissionCode.OperationLogRead,
  },
  accounts: {
    route: '/settings/accounts',
    futureWritePermission: PlatformPermissionCode.AccountWrite,
  },
} as const;
