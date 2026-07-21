import type { ListRuntimeCopy, MessageItem } from '@/types/models';
import {
  fetchMiniappMessagePage,
  fetchMiniappMessageUnreadCount,
  markAllMiniappMessagesRead,
  markMiniappMessageRead,
  type MiniappMessageDto,
  type MiniappMessagePagination,
  type MiniappMessageQuery,
} from './miniapp-message-api';

export interface MessageLoadOptions extends MiniappMessageQuery {
  appendItems?: MessageItem[];
}

export interface NotificationReadWindow {
  items: MessageItem[];
  pagination: MiniappMessagePagination;
}

const messageRuntimeCopy: ListRuntimeCopy = {
  loading: { state: 'loading', title: '正在加载消息', description: '正在同步面试通知和投递进展，请稍候。' },
  empty: { state: 'empty', title: '暂无消息', description: '当前分类没有消息。' },
  error: { state: 'error', title: '消息暂时加载失败', description: '当前网络或服务状态不稳定，稍后可重试刷新。', actionText: '重试' },
};

function mergeMessageItems(existing: MessageItem[], next: MessageItem[]) {
  const items = new Map(existing.map((item) => [item.id, item]));
  for (const item of next) {
    items.set(item.id, item);
  }
  return [...items.values()];
}

function toMessageType(type: MiniappMessageDto['type']): MessageItem['type'] {
  if (type === 'delivery_progress') return '投递进度';
  if (type === 'interview') return '面试通知';
  return '系统通知';
}

function toMessageItem(input: MiniappMessageDto): MessageItem {
  const type = toMessageType(input.type);
  const relatedObjectText = input.relatedType === 'interview'
    ? '面试反馈'
    : input.relatedType === 'application'
      ? '投递反馈'
      : '通知详情';

  return {
    id: input.messageId,
    type,
    title: input.title,
    summary: input.summary,
    body: input.summary,
    createdAt: input.createdAt,
    unread: !input.readAt,
    relatedObjectText,
    relatedType: input.relatedType,
    relatedId: input.relatedId,
  };
}

export function getNotificationCenter() {
  return {
    items: [],
    unreadCount: 0,
    runtimeCopy: messageRuntimeCopy,
    pagination: { page: 1, pageSize: 20, totalItems: 0, totalPages: 0, hasMore: false },
  };
}

function applyReadState(current: NotificationReadWindow, shouldMarkRead: (item: MessageItem) => boolean) {
  return {
    items: current.items.map((item) => item.unread && shouldMarkRead(item) ? { ...item, unread: false } : item),
    runtimeCopy: messageRuntimeCopy,
    pagination: current.pagination,
  };
}

export async function loadNotificationCenterWithState(options: MessageLoadOptions = {}) {
  try {
    const [messagePage, unreadCount] = await Promise.all([
      fetchMiniappMessagePage(options),
      fetchMiniappMessageUnreadCount(),
    ]);

    return {
      data: {
        items: mergeMessageItems(options.appendItems ?? [], messagePage.items.map(toMessageItem)),
        unreadCount,
        runtimeCopy: messageRuntimeCopy,
        pagination: messagePage.pagination,
      },
      source: 'api' as const,
    };
  } catch (error) {
    return {
      source: 'error' as const,
      notice: error instanceof Error ? error.message : '消息暂时加载失败，请稍后重试。',
    };
  }
}

export async function markNotificationRead(messageId: string, current?: NotificationReadWindow) {
  await markMiniappMessageRead(messageId);
  return current ? applyReadState(current, (item) => item.id === messageId) : undefined;
}

export async function markAllNotificationsRead(current?: NotificationReadWindow) {
  await markAllMiniappMessagesRead();
  return current ? applyReadState(current, () => true) : undefined;
}
