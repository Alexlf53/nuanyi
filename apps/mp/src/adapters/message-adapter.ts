import { getNotificationCenter, loadNotificationCenterWithState, markAllNotificationsRead, markNotificationRead } from './notification-store';
import type { ListScene, MessageItem } from '@/types/models';

export type MessageCenterViewModel = ListScene<MessageItem>;
export type DataSourceState = 'api' | 'fixture' | 'fallback';

export interface LoadableViewModel<T> {
  data: T;
  source: DataSourceState | 'local';
  notice?: string;
}

export function getMessages(): MessageCenterViewModel {
  const { items, runtimeCopy } = getNotificationCenter();
  return { items, runtimeCopy };
}

export async function loadMessagesWithState(): Promise<LoadableViewModel<MessageCenterViewModel>> {
  return loadNotificationCenterWithState();
}

export async function loadMessages(): Promise<MessageCenterViewModel> {
  return (await loadMessagesWithState()).data;
}

export async function readMessage(messageId: string) {
  return markNotificationRead(messageId);
}

export async function readAllMessages() {
  return markAllNotificationsRead();
}
