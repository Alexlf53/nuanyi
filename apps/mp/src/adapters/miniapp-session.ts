import { MP_MINIAPP_SESSION_USER_ID } from './mp-config';

export const MINIAPP_SESSION_USER_ID_HEADER = 'x-miniapp-session-user-id';

export interface MiniappSessionContext {
  userId: string;
  header: Record<string, string>;
}

export interface MiniappWechatLoginProviderResult {
  code?: string;
  sessionKey?: string;
  openId?: string;
  unionId?: string;
}

export interface MiniappSessionProviderContract {
  mode: 'dev-header' | 'real-wechat';
  login(): Promise<MiniappWechatLoginProviderResult | undefined>;
  resolveCandidateSession(): MiniappSessionContext | Promise<MiniappSessionContext>;
}

function createDevHeaderMiniappSessionContext(): MiniappSessionContext {
  return {
    userId: MP_MINIAPP_SESSION_USER_ID,
    header: {
      [MINIAPP_SESSION_USER_ID_HEADER]: MP_MINIAPP_SESSION_USER_ID,
    },
  };
}

export const miniappSessionProvider: MiniappSessionProviderContract = {
  mode: 'dev-header',
  async login() {
    return undefined;
  },
  resolveCandidateSession() {
    return createDevHeaderMiniappSessionContext();
  },
};

export function getMiniappSessionContext(): MiniappSessionContext {
  return createDevHeaderMiniappSessionContext();
}

export function createMiniappSessionHeader() {
  return getMiniappSessionContext().header;
}
