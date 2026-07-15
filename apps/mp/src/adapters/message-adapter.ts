import { getNotificationCenter, loadNotificationCenterWithState, markAllNotificationsRead, markNotificationRead, type MessageLoadOptions } from './notification-store';
import type { ListScene, MessageItem } from '@/types/models';
import type { MiniappMessagePagination } from './miniapp-message-api';

export type MessagePagination = MiniappMessagePagination;
export type MessageCenterViewModel = ListScene<MessageItem> & { pagination: MessagePagination };
export type DataSourceState = 'api' | 'fallback';

export interface LoadableViewModel<T> {
  data: T;
  source: DataSourceState;
  notice?: string;
}

export function getInitialMessageState(): MessageCenterViewModel {
  const { runtimeCopy } = getNotificationCenter();
  return {
    items: [],
    runtimeCopy,
    pagination: { supported: false, hasMore: false, limit: 20 },
  };
}

export function getMessages(): MessageCenterViewModel {
  return getInitialMessageState();
}

export async function loadMessagesWithState(options: MessageLoadOptions = {}): Promise<LoadableViewModel<MessageCenterViewModel>> {
  return loadNotificationCenterWithState(options);
}

export async function loadMessages(): Promise<MessageCenterViewModel> {
  return (await loadMessagesWithState()).data;
}

export async function readMessage(messageId: string, current?: MessageCenterViewModel) {
  return markNotificationRead(messageId, current);
}

export async function readAllMessages(current?: MessageCenterViewModel) {
  return markAllNotificationsRead(current);
}
