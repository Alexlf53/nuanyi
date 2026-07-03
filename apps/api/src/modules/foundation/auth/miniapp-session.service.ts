import { Injectable } from '@nestjs/common';
import { createAuthHttpException } from './auth-error-response';
import { RequestActor, RequestContext, createRequestContext } from './request-context';

export interface MiniappSessionScope {
  userId: string;
  actor: RequestActor;
  requestContext: RequestContext;
}

@Injectable()
export class MiniappSessionService {
  resolve(headers: { userId?: string }): MiniappSessionScope {
    const userId = headers.userId?.trim();

    if (!userId) {
      throw createAuthHttpException(401, 'AUTH_MINIAPP_SESSION_REQUIRED', '小程序登录状态必填');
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
