'use client';

import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { getAdminSession } from './admin-api-client';
import { setAdminPermissionSession } from './admin-permission-facade';

export type AdminRbacVisibilityStatus = 'loading' | 'ready' | 'no-session';

type AdminRbacVisibility = {
  status: AdminRbacVisibilityStatus;
  message: string;
  canAccess: (requiredPermission: PlatformPermissionCode) => boolean;
  canAccessRoute: (routeKey: string) => boolean;
  refresh: () => Promise<void>;
};

const routePermissionRequirements: Record<string, PlatformPermissionCode> = {
  dashboard: PlatformPermissionCode.DashboardRead,
  audit: PlatformPermissionCode.AuditRead,
  'company-onboarding-audit': PlatformPermissionCode.AuditRead,
  'job-posting-audit': PlatformPermissionCode.AuditRead,
  'disability-certification-audit': PlatformPermissionCode.AuditRead,
  leads: PlatformPermissionCode.LeadRead,
  'company-onboarding-leads': PlatformPermissionCode.LeadRead,
  'disability-registration-leads': PlatformPermissionCode.LeadRead,
  'lead-interviews': PlatformPermissionCode.LeadRead,
  interviews: PlatformPermissionCode.LeadRead,
  'member-company': PlatformPermissionCode.AccountWrite,
  'member-disability': PlatformPermissionCode.AccountWrite,
  roles: PlatformPermissionCode.RoleWrite,
  logs: PlatformPermissionCode.OperationLogRead,
  accounts: PlatformPermissionCode.AccountWrite,
};

const AdminRbacVisibilityContext = createContext<AdminRbacVisibility | null>(null);

export function AdminRbacVisibilityProvider({ children }: React.PropsWithChildren) {
  const [status, setStatus] = useState<AdminRbacVisibilityStatus>('loading');
  const [message, setMessage] = useState('正在读取当前角色权限');
  const [permissionCodes, setPermissionCodes] = useState<PlatformPermissionCode[]>([]);

  const refresh = useCallback(async () => {
    try {
      const session = getAdminSession();
      setPermissionCodes([...session.permissions]);
      setStatus('ready');
      setMessage('');
    } catch {
      setPermissionCodes([]);
      setStatus('no-session');
      setMessage('平台登录状态缺失，请先登录');
    }
  }, []);

  useEffect(() => {
    setAdminPermissionSession(status === 'ready' ? { permissions: permissionCodes } : null);
    return () => setAdminPermissionSession(null);
  }, [permissionCodes, status]);

  useEffect(() => {
    const timer = window.setTimeout(() => void refresh(), 0);
    return () => window.clearTimeout(timer);
  }, [refresh]);

  const value = useMemo<AdminRbacVisibility>(() => {
    const canAccess = (requiredPermission: PlatformPermissionCode) =>
      status === 'ready' && permissionCodes.includes(requiredPermission);
    const canAccessRoute = (routeKey: string) => {
      const requiredPermission = routePermissionRequirements[routeKey];
      return requiredPermission ? canAccess(requiredPermission) : false;
    };

    return { status, message, canAccess, canAccessRoute, refresh };
  }, [message, permissionCodes, refresh, status]);

  return <AdminRbacVisibilityContext.Provider value={value}>{children}</AdminRbacVisibilityContext.Provider>;
}

export function useAdminRbacVisibility() {
  const visibility = useContext(AdminRbacVisibilityContext);
  if (!visibility) {
    throw new Error('AdminRbacVisibilityProvider 缺失');
  }
  return visibility;
}
