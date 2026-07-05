import { PlatformPermissionCode } from '@nuanyi/shared-kernel';

export type AdminPermissionSession = {
  dataScope?: string | null;
  permissions?: readonly PlatformPermissionCode[];
  roles?: readonly string[];
};

export const ADMIN_PERMISSION_FACADE_DEFAULT = 'allow_when_session_permissions_absent' as const;

export function hasPlatformPermission(
  session: AdminPermissionSession | null | undefined,
  requiredPermission: PlatformPermissionCode,
) {
  if (!session?.permissions) {
    return true;
  }

  return session.permissions.includes(requiredPermission);
}

export function canUseAuditReviewPermission(session?: AdminPermissionSession | null) {
  return hasPlatformPermission(session, PlatformPermissionCode.AuditReview);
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
  configs: {
    route: '/settings/configs',
    futureWritePermission: null,
  },
} as const;
