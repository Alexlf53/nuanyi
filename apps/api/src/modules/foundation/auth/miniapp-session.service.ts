import { Inject, Injectable } from '@nestjs/common';
import { createAuthHttpException } from './auth-error-response';
import { RequestActor, RequestContext } from './request-context';
import {
  FailClosedSessionAdapter,
  HeaderSessionAdapter,
  SESSION_ADAPTER,
  SessionAdapterPort,
  SessionHeaderInput,
} from './session-adapter';

export interface MiniappSessionScope {
  accountId: string;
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

  fromRequestContext(requestContext: RequestContext): MiniappSessionScope {
    if (requestContext.source !== 'miniapp' || !requestContext.actor.accountId || !requestContext.actor.userId) {
      throw createAuthHttpException(401, 'AUTH_MINIAPP_SESSION_REQUIRED', '小程序登录状态必填');
    }
    return { accountId: requestContext.actor.accountId, userId: requestContext.actor.userId, actor: requestContext.actor, requestContext };
  }

  async resolveAsync(headers: SessionHeaderInput): Promise<MiniappSessionScope> {
    if ((headers.authorization?.trim() || headers.cookie?.trim()) && this.sessionAdapter.resolveMiniappAsync) {
      const session = await this.sessionAdapter.resolveMiniappAsync(headers);
      if (session) {
        return session;
      }
    }

    const headerSession = new HeaderSessionAdapter().resolveMiniapp(headers);
    if (headerSession) {
      return headerSession;
    }

    const fallback = this.sessionAdapter.resolveMiniapp(headers);
    if (fallback) {
      return fallback;
    }

    throw createAuthHttpException(401, 'AUTH_MINIAPP_SESSION_REQUIRED', '小程序登录状态必填');
  }
}
