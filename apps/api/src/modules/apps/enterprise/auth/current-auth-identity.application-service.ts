import { Inject, Injectable } from '@nestjs/common';
import type { EnterpriseCurrentAuthIdentityDto } from '@nuanyi/shared-kernel';
import { AuthDomainService } from '../../../domain/auth/auth.domain-service';
import { createAuthHttpException } from '../../../foundation/auth/auth-error-response';
import { EnterpriseSessionService } from '../../../foundation/auth/enterprise-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';

@Injectable()
export class EnterpriseCurrentAuthIdentityApplicationService {
  constructor(
    @Inject(AuthDomainService)
    private readonly auth: AuthDomainService,
    @Inject(EnterpriseSessionService)
    private readonly sessions: EnterpriseSessionService,
  ) {}

  async getCurrent(requestContext: RequestContext): Promise<EnterpriseCurrentAuthIdentityDto> {
    const session = this.sessions.fromRequestContext(requestContext);
    if (!session.accountId) {
      throw createAuthHttpException(401, 'AUTH_ENTERPRISE_SESSION_REQUIRED', '企业登录状态必填');
    }
    return this.auth.getEnterpriseCurrentIdentity(session.accountId, session.companyId);
  }
}
