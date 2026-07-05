import { Injectable } from '@nestjs/common';
import {
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  PlatformPermissionCode,
  PlatformRoleCode,
  enterpriseAdminPermissions,
  PLATFORM_ROLE_PERMISSION_PRESETS,
} from '@nuanyi/shared-kernel';
import { RequestActor, RequestContext, createRequestContext } from './request-context';

export const SESSION_ADAPTER = Symbol('SESSION_ADAPTER');
export const SESSION_SOURCE_DIAGNOSTIC = Symbol('SESSION_SOURCE_DIAGNOSTIC');
export const SESSION_SOURCE_MODE_ENV = 'NUNYI_API_SESSION_SOURCE_MODE';

export type SessionSourceMode = 'auto' | 'header' | 'real';
export type SessionSourceName = 'header' | 'unconfigured';

export interface SessionSourceDiagnostic {
  mode: SessionSourceMode;
  adapter: 'header';
  source: SessionSourceName;
  fallbackEnabled: boolean;
  realSessionEnabled: boolean;
  reason: string;
}

export interface AdminSessionRecord {
  accountId: string;
  actor: RequestActor;
  requestContext: RequestContext;
  roles: PlatformRoleCode[];
  permissions: PlatformPermissionCode[];
}

export interface EnterpriseSessionRecord {
  companyId: string;
  accountId: string;
  actor: RequestActor;
  requestContext: RequestContext;
  roles: EnterpriseRoleCode[];
  permissions: EnterprisePermissionCode[];
}

export interface MiniappSessionRecord {
  userId: string;
  actor: RequestActor;
  requestContext: RequestContext;
}

export interface SessionAdapterPort {
  resolveAdmin(headers: { accountId?: string; roleCode?: string }): AdminSessionRecord | null;
  resolveEnterprise(headers: { companyId?: string; accountId?: string }): EnterpriseSessionRecord | null;
  resolveMiniapp(headers: { userId?: string }): MiniappSessionRecord | null;
}

export const PLATFORM_HEADER_ROLE_PERMISSION_PRESETS = PLATFORM_ROLE_PERMISSION_PRESETS;

export function resolveSessionSourceMode(rawValue: string | undefined = process.env[SESSION_SOURCE_MODE_ENV]): SessionSourceMode {
  const value = rawValue?.trim();

  if (!value) {
    return 'auto';
  }

  if (value === 'auto' || value === 'header' || value === 'real') {
    return value;
  }

  throw new Error(`Unsupported ${SESSION_SOURCE_MODE_ENV}: ${value}`);
}

export function createSessionSourceDiagnostic(input: { mode?: SessionSourceMode } = {}): SessionSourceDiagnostic {
  const mode = input.mode ?? resolveSessionSourceMode();

  if (mode === 'real') {
    return {
      mode,
      adapter: 'header',
      source: 'unconfigured',
      fallbackEnabled: false,
      realSessionEnabled: false,
      reason: 'real session source is not configured yet',
    };
  }

  return {
    mode,
    adapter: 'header',
    source: 'header',
    fallbackEnabled: true,
    realSessionEnabled: false,
    reason: mode === 'header'
      ? 'header mode explicitly enables dev/test session fallback'
      : 'auto mode uses header fallback until real session source is configured',
  };
}

export function createSessionAdapterForMode(mode: SessionSourceMode = resolveSessionSourceMode()): SessionAdapterPort {
  return mode === 'real' ? new UnconfiguredSessionAdapter() : new HeaderSessionAdapter();
}

@Injectable()
export class HeaderSessionAdapter implements SessionAdapterPort {
  resolveAdmin(headers: { accountId?: string; roleCode?: string }): AdminSessionRecord | null {
    const accountId = headers.accountId?.trim();

    if (!accountId) {
      return null;
    }

    const actor: RequestActor = {
      actorId: accountId,
      actorType: 'platform_admin',
      accountId,
    };
    const role = resolvePlatformHeaderRole(headers.roleCode);
    const roles = [role];
    const permissions = [...PLATFORM_HEADER_ROLE_PERMISSION_PRESETS[role]];

    return {
      accountId,
      actor,
      roles,
      permissions,
      requestContext: createRequestContext({
        actor,
        source: 'admin',
        roles,
        permissions,
      }),
    };
  }

  resolveEnterprise(headers: { companyId?: string; accountId?: string }): EnterpriseSessionRecord | null {
    const companyId = headers.companyId?.trim();
    const accountId = headers.accountId?.trim();

    if (!companyId || !accountId) {
      return null;
    }

    const actor: RequestActor = {
      actorId: accountId,
      actorType: 'enterprise_account',
      accountId,
      companyId,
    };
    const roles = [EnterpriseRoleCode.Admin];
    const permissions = [...enterpriseAdminPermissions];

    return {
      companyId,
      accountId,
      actor,
      roles,
      permissions,
      requestContext: createRequestContext({
        actor,
        source: 'enterprise',
        roles,
        permissions,
      }),
    };
  }

  resolveMiniapp(headers: { userId?: string }): MiniappSessionRecord | null {
    const userId = headers.userId?.trim();

    if (!userId) {
      return null;
    }

    const actor: RequestActor = {
      actorId: userId,
      actorType: 'miniapp_user',
      userId,
    };

    return {
      userId,
      actor,
      requestContext: createRequestContext({
        actor,
        source: 'miniapp',
      }),
    };
  }
}

function resolvePlatformHeaderRole(rawRoleCode: string | undefined): PlatformRoleCode {
  const roleCode = rawRoleCode?.trim();

  if (!roleCode) {
    return PlatformRoleCode.PlatformAdmin;
  }

  if (Object.values(PlatformRoleCode).includes(roleCode as PlatformRoleCode)) {
    return roleCode as PlatformRoleCode;
  }

  return PlatformRoleCode.Auditor;
}

export class UnconfiguredSessionAdapter implements SessionAdapterPort {
  resolveAdmin(): AdminSessionRecord | null {
    return null;
  }

  resolveEnterprise(): EnterpriseSessionRecord | null {
    return null;
  }

  resolveMiniapp(): MiniappSessionRecord | null {
    return null;
  }
}
