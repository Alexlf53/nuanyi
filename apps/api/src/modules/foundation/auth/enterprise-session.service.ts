import { Injectable } from '@nestjs/common';
import { EnterprisePermissionCode, EnterpriseRoleCode, enterpriseAdminPermissions } from '@nuanyi/shared-kernel';
import { createAuthHttpException } from './auth-error-response';
import { RequestActor, RequestContext, createRequestContext } from './request-context';

export interface EnterpriseSessionScope {
  companyId: string;
  accountId: string | null;
  actor: RequestActor;
  requestContext: RequestContext;
  roles: EnterpriseRoleCode[];
  permissions: EnterprisePermissionCode[];
}

@Injectable()
export class EnterpriseSessionService {
  resolve(headers: { companyId?: string; accountId?: string }): EnterpriseSessionScope {
    const companyId = headers.companyId?.trim();
    const accountId = headers.accountId?.trim();

    if (!companyId || !accountId) {
      throw createAuthHttpException(401, 'AUTH_ENTERPRISE_SESSION_REQUIRED', '企业登录状态必填');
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

  assertCompanyScope(session: EnterpriseSessionScope, requestedCompanyId?: string): void {
    if (requestedCompanyId?.trim() && requestedCompanyId.trim() !== session.companyId) {
      throw createAuthHttpException(403, 'AUTH_COMPANY_SCOPE_MISMATCH', '只能操作当前企业数据');
    }
  }
}
