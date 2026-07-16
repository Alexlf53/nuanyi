import { Inject, Injectable } from '@nestjs/common';
import { createAuthHttpException } from './auth-error-response';
import { RequestActor, RequestContext } from './request-context';
import { FailClosedSessionAdapter, SESSION_ADAPTER, SessionAdapterPort } from './session-adapter';

export interface MiniappSessionScope {
  userId: string;
  actor: RequestActor;
  requestContext: RequestContext;
}

@Injectable()
export class MiniappSessionService {
  constructor(
    @Inject(SESSION_ADAPTER)
    private readonly sessionAdapter: SessionAdapterPort = new FailClosedSessionAdapter(),
  ) {}

  resolve(headers: { userId?: string }): MiniappSessionScope {
    const session = this.sessionAdapter.resolveMiniapp(headers);

    if (!session) {
      throw createAuthHttpException(401, 'AUTH_MINIAPP_SESSION_REQUIRED', '小程序登录状态必填');
    }

    return session;
  }
}
