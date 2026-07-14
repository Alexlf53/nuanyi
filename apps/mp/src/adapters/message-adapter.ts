import { getNotificationCenter, loadNotificationCenterWithState, markAllNotificationsRead, markNotificationRead } from './notification-store';
import type { ListScene, MessageItem } from '@/types/models';

export type MessageCenterViewModel = ListScene<MessageItem>;
export type DataSourceState = 'api';

export interface LoadableViewModel<T> {
  data: T;
  source: DataSourceState;
  notice?: string;
}

export function getInitialMessageState(): MessageCenterViewModel {
  const { runtimeCopy } = getNotificationCenter();
  return { items: [], runtimeCopy };
}

export function getMessages(): MessageCenterViewModel {
  return getInitialMessageState();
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
