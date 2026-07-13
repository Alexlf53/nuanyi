'use client';

import { PlatformPermissionCode } from '@nuanyi/shared-kernel';
import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { adminRbacClient, getSafeAdminRbacErrorMessage } from '../settings/admin-rbac-client';
import { getAdminSessionRoleCode } from './admin-api-client';
import { setAdminPermissionSession } from './admin-permission-facade';

export type AdminRbacVisibilityStatus = 'loading' | 'ready' | 'no-session' | 'api-error' | 'role-not-found';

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
  risk: PlatformPermissionCode.RiskRead,
  roles: PlatformPermissionCode.RoleWrite,
  logs: PlatformPermissionCode.OperationLogRead,
};

const AdminRbacVisibilityContext = createContext<AdminRbacVisibility | null>(null);

export function AdminRbacVisibilityProvider({ children }: React.PropsWithChildren) {
  const [status, setStatus] = useState<AdminRbacVisibilityStatus>('loading');
  const [message, setMessage] = useState('正在读取当前角色权限');
  const [permissionCodes, setPermissionCodes] = useState<PlatformPermissionCode[]>([]);

  const refresh = useCallback(async () => {
    let roleCode: string;
    try {
      roleCode = getAdminSessionRoleCode();
    } catch {
      setPermissionCodes([]);
      setStatus('no-session');
      setMessage('平台登录状态缺失，请先登录');
      return;
    }

    try {
      const roles = await adminRbacClient.list();
      const currentRole = roles.find((role) => role.key === roleCode);
      if (!currentRole) {
        setPermissionCodes([]);
        setStatus('role-not-found');
        setMessage('当前登录角色未在权限配置中找到');
        return;
      }
      setPermissionCodes(currentRole.permissionCodes);
      setStatus('ready');
      setMessage('');
    } catch (error) {
      setPermissionCodes([]);
      setStatus('api-error');
      setMessage(getSafeAdminRbacErrorMessage(error, '角色权限读取失败，请稍后重试'));
    }
  }, []);

  useEffect(() => {
    setAdminPermissionSession(status === 'ready' ? { permissions: permissionCodes } : null);
    return () => setAdminPermissionSession(null);
  }, [permissionCodes, status]);

  useEffect(() => {
    void refresh();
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
