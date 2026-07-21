import { getNotificationCenter, loadNotificationCenterWithState, markAllNotificationsRead, markNotificationRead, type MessageLoadOptions } from './notification-store';
import type { ListScene, MessageItem } from '@/types/models';
import type { MiniappMessagePagination } from './miniapp-message-api';

export type MessagePagination = MiniappMessagePagination;
export type MessageCenterViewModel = ListScene<MessageItem> & { pagination: MessagePagination };
export type DataSourceState = 'api' | 'error';

export interface ApiLoadableViewModel<T> {
  data: T;
  source: 'api';
}

export interface ErrorLoadableViewModel {
  source: 'error';
  notice?: string;
}

export type LoadableViewModel<T> = ApiLoadableViewModel<T> | ErrorLoadableViewModel;

export function getInitialMessageState(): MessageCenterViewModel {
  const { runtimeCopy } = getNotificationCenter();
  return {
    items: [],
    runtimeCopy,
    pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0, hasMore: false },
  };
}

export function getMessages(): MessageCenterViewModel {
  return getInitialMessageState();
}

export async function loadMessagesWithState(options: MessageLoadOptions = {}): Promise<LoadableViewModel<MessageCenterViewModel>> {
  return loadNotificationCenterWithState(options);
}

export async function loadMessages(): Promise<MessageCenterViewModel> {
  const result = await loadMessagesWithState();
  if (result.source === 'error') {
    throw new Error(result.notice ?? '消息暂时加载失败，请稍后重试。');
  }
  return result.data;
}

export async function readMessage(messageId: string, current?: MessageCenterViewModel) {
  return markNotificationRead(messageId, current);
}

export async function readAllMessages(current?: MessageCenterViewModel) {
  return markAllNotificationsRead(current);
}
