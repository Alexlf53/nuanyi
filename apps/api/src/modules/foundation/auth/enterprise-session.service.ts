import { Inject, Injectable } from '@nestjs/common';
import { EnterprisePermissionCode, EnterpriseRoleCode } from '@nuanyi/shared-kernel';
import { createAuthHttpException } from './auth-error-response';
import { RequestActor, RequestContext } from './request-context';
import {
  FailClosedSessionAdapter,
  HeaderSessionAdapter,
  SESSION_ADAPTER,
  SessionAdapterPort,
  SessionHeaderInput,
} from './session-adapter';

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
  constructor(
    @Inject(SESSION_ADAPTER)
    private readonly sessionAdapter: SessionAdapterPort = new FailClosedSessionAdapter(),
  ) {}

  resolve(headers: SessionHeaderInput): EnterpriseSessionScope {
    const session = this.sessionAdapter.resolveEnterprise(headers);

    if (!session) {
      throw createAuthHttpException(401, 'AUTH_ENTERPRISE_SESSION_REQUIRED', '企业登录状态必填');
    }

    return session;
  }

  fromRequestContext(requestContext: RequestContext): EnterpriseSessionScope {
    if (requestContext.source !== 'enterprise' || !requestContext.actor.companyId) {
      throw createAuthHttpException(401, 'AUTH_ENTERPRISE_SESSION_REQUIRED', '企业登录状态必填');
    }

    return {
      companyId: requestContext.actor.companyId,
      accountId: requestContext.actor.accountId ?? null,
      actor: requestContext.actor,
      requestContext,
      roles: requestContext.roles as EnterpriseRoleCode[],
      permissions: requestContext.permissions as EnterprisePermissionCode[],
    };
  }

  async resolveAsync(headers: SessionHeaderInput): Promise<EnterpriseSessionScope> {
    if ((headers.authorization?.trim() || headers.cookie?.trim()) && this.sessionAdapter.resolveEnterpriseAsync) {
      const session = await this.sessionAdapter.resolveEnterpriseAsync(headers);
      if (session) {
        return session;
      }
    }

    const headerSession = new HeaderSessionAdapter().resolveEnterprise(headers);
    if (headerSession) {
      return headerSession;
    }

    const fallback = this.sessionAdapter.resolveEnterprise(headers);
    if (fallback) {
      return fallback;
    }

    throw createAuthHttpException(401, 'AUTH_ENTERPRISE_SESSION_REQUIRED', '企业登录状态必填');
  }

  assertCompanyScope(session: EnterpriseSessionScope, requestedCompanyId?: string): void {
    if (requestedCompanyId?.trim() && requestedCompanyId.trim() !== session.companyId) {
      throw createAuthHttpException(403, 'AUTH_COMPANY_SCOPE_MISMATCH', '只能操作当前企业数据');
    }
  }
}
