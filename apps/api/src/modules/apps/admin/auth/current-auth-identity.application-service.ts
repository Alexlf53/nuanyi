import { Inject, Injectable } from '@nestjs/common';
import type { AdminCurrentAuthIdentityDto } from '@nuanyi/shared-kernel';
import { AuthDomainService } from '../../../domain/auth/auth.domain-service';
import { createAuthHttpException } from '../../../foundation/auth/auth-error-response';
import { AdminSessionService } from '../../../foundation/auth/admin-session.service';
import { RequestContext } from '../../../foundation/auth/request-context';

@Injectable()
export class AdminCurrentAuthIdentityApplicationService {
  constructor(
    @Inject(AuthDomainService)
    private readonly auth: AuthDomainService,
    @Inject(AdminSessionService)
    private readonly sessions: AdminSessionService,
  ) {}

  async getCurrent(requestContext: RequestContext): Promise<AdminCurrentAuthIdentityDto> {
    const session = this.sessions.fromRequestContext(requestContext);
    if (!session.accountId) {
      throw createAuthHttpException(401, 'AUTH_ADMIN_SESSION_REQUIRED', '平台登录状态必填');
    }
    return this.auth.getAdminCurrentIdentity(session.accountId);
  }
}
