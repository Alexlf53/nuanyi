import {
  EnterprisePermissionCode,
  EnterpriseRoleCode,
  PlatformPermissionCode,
  PlatformRoleCode,
} from '@nuanyi/shared-kernel';

export type RequestActorType = 'platform_admin' | 'enterprise_account' | 'miniapp_user';
export type RequestSource = 'admin' | 'enterprise' | 'miniapp';
export type RequestPermissionCode = PlatformPermissionCode | EnterprisePermissionCode;
export type RequestRoleCode = PlatformRoleCode | EnterpriseRoleCode;

export interface RequestActor {
  actorId: string;
  actorType: RequestActorType;
  accountId?: string;
  userId?: string;
  companyId?: string;
}

export interface RequestContext {
  actor: RequestActor;
  source: RequestSource;
  roles: RequestRoleCode[];
  permissions: RequestPermissionCode[];
}

export function createRequestContext(input: {
  actor: RequestActor;
  source: RequestSource;
  roles?: RequestRoleCode[];
  permissions?: RequestPermissionCode[];
}): RequestContext {
  return {
    actor: input.actor,
    source: input.source,
    roles: input.roles ?? [],
    permissions: input.permissions ?? [],
  };
}
