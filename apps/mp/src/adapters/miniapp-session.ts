import { MP_MINIAPP_SESSION_USER_ID } from './mp-config';

export const MINIAPP_SESSION_USER_ID_HEADER = 'x-miniapp-session-user-id';

export interface MiniappSessionContext {
  userId: string;
  header: Record<string, string>;
}

export function getMiniappSessionContext(): MiniappSessionContext {
  return {
    userId: MP_MINIAPP_SESSION_USER_ID,
    header: {
      [MINIAPP_SESSION_USER_ID_HEADER]: MP_MINIAPP_SESSION_USER_ID,
    },
  };
}

export function createMiniappSessionHeader() {
  return getMiniappSessionContext().header;
}
