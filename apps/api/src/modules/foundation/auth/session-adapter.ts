import { Injectable } from '@nestjs/common';
import {
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  PlatformPermissionCode,
  PlatformRoleCode,
  enterpriseAdminPermissions,
} from '@nuanyi/shared-kernel';
import { RequestActor, RequestContext, createRequestContext } from './request-context';

export const SESSION_ADAPTER = Symbol('SESSION_ADAPTER');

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
  resolveAdmin(headers: { accountId?: string }): AdminSessionRecord | null;
  resolveEnterprise(headers: { companyId?: string; accountId?: string }): EnterpriseSessionRecord | null;
  resolveMiniapp(headers: { userId?: string }): MiniappSessionRecord | null;
}

@Injectable()
export class HeaderSessionAdapter implements SessionAdapterPort {
  resolveAdmin(headers: { accountId?: string }): AdminSessionRecord | null {
    const accountId = headers.accountId?.trim();

    if (!accountId) {
      return null;
    }

    const actor: RequestActor = {
      actorId: accountId,
      actorType: 'platform_admin',
      accountId,
    };
    const roles = [PlatformRoleCode.Auditor];
    const permissions = [
      PlatformPermissionCode.AuditRead,
      PlatformPermissionCode.AuditReview,
    ];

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
