import type { MessageItem } from '@/types/models';
import {
  fetchMiniappMessageUnreadCount,
  fetchMiniappMessagePage,
  markAllMiniappMessagesRead,
  markMiniappMessageRead,
  type MiniappMessageDto,
  type MiniappMessagePagination,
  type MiniappMessageQuery
} from './miniapp-message-api';
import type { ListRuntimeCopy } from '@/types/models';

export interface MessageLoadOptions extends MiniappMessageQuery {
  appendItems?: MessageItem[];
}

export interface NotificationReadWindow {
  items: MessageItem[];
  pagination: MiniappMessagePagination;
}

function mergeMessageItems(existing: MessageItem[], next: MessageItem[]) {
  const items = new Map(existing.map((item) => [item.id, item]));
  for (const item of next) {
    items.set(item.id, item);
  }
  return [...items.values()];
}

const messageRuntimeCopy: ListRuntimeCopy = {
  loading: { state: 'loading', title: '正在加载消息', description: '正在同步面试通知和投递进展，请稍候。' },
  empty: { state: 'empty', title: '暂无消息', description: '当前分类没有消息。' },
  error: { state: 'error', title: '消息暂时加载失败', description: '当前网络或服务状态不稳定，稍后可重试刷新。', actionText: '重试' }
};

function toMessageType(type: MiniappMessageDto['type']): MessageItem['type'] {
  if (type === 'delivery_progress') {
    return '投递进度';
  }

  if (type === 'interview') {
    return '面试通知';
  }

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
    relatedId: input.relatedId
  };
}

export function getNotificationCenter() {
  return {
    items: [],
    unreadCount: 0,
    runtimeCopy: messageRuntimeCopy,
    pagination: { supported: false, hasMore: false, limit: 20 },
  };
}

function applyReadState(
  current: NotificationReadWindow,
  shouldMarkRead: (item: MessageItem) => boolean,
) {
  const items = current.items.map((item) => {
    if (!item.unread || !shouldMarkRead(item)) {
      return item;
    }

    return { ...item, unread: false };
  });

  return {
    items,
    runtimeCopy: messageRuntimeCopy,
    pagination: current.pagination,
  };
}

export async function loadNotificationCenterWithState(options: MessageLoadOptions = {}) {
  const limit = options.limit ?? 20;
  try {
    const [messagePage, unreadCount] = await Promise.all([
      fetchMiniappMessagePage(options),
      fetchMiniappMessageUnreadCount()
    ]);
    const items = mergeMessageItems(options.appendItems ?? [], messagePage.items.map(toMessageItem));
    return {
      data: {
        items,
        unreadCount,
        runtimeCopy: messageRuntimeCopy,
        pagination: messagePage.pagination,
      },
      source: 'api' as const
    };
  } catch (error) {
    return {
      data: {
        items: options.appendItems ?? [],
        unreadCount: 0,
        runtimeCopy: messageRuntimeCopy,
        pagination: { supported: false, hasMore: false, limit },
      },
      source: 'fallback' as const,
      notice: error instanceof Error ? error.message : '消息暂时加载失败，请稍后重试。'
    };
  }
}

export async function markNotificationRead(messageId: string, current?: NotificationReadWindow) {
  await markMiniappMessageRead(messageId);

  if (current) {
    return applyReadState(current, (item) => item.id === messageId);
  }

  return (await loadNotificationCenterWithState()).data;
}

export async function markAllNotificationsRead(current?: NotificationReadWindow) {
  await markAllMiniappMessagesRead();

  if (current) {
    return applyReadState(current, () => true);
  }

  return (await loadNotificationCenterWithState()).data;
}
