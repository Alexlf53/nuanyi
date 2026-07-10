import type { MessageItem } from '@/types/models';
import {
  fetchMiniappMessageUnreadCount,
  fetchMiniappMessages,
  markAllMiniappMessagesRead,
  markMiniappMessageRead,
  type MiniappMessageDto
} from './miniapp-message-api';
import type { ListRuntimeCopy } from '@/types/models';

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
    runtimeCopy: messageRuntimeCopy
  };
}

export async function loadNotificationCenterWithState() {
  try {
    const [messageDtos, unreadCount] = await Promise.all([
      fetchMiniappMessages(),
      fetchMiniappMessageUnreadCount()
    ]);
    const items = messageDtos.map(toMessageItem);
    return {
      data: {
        items,
        unreadCount,
        runtimeCopy: messageRuntimeCopy
      },
      source: 'api' as const
    };
  } catch (error) {
    return {
      data: {
        items: [],
        unreadCount: 0,
        runtimeCopy: messageRuntimeCopy
      },
      source: 'api' as const,
      notice: error instanceof Error ? error.message : '消息暂时加载失败，请稍后重试。'
    };
  }
}

export async function markNotificationRead(messageId: string) {
  await markMiniappMessageRead(messageId);
  return (await loadNotificationCenterWithState()).data.items;
}

export async function markAllNotificationsRead() {
  await markAllMiniappMessagesRead();
  return (await loadNotificationCenterWithState()).data.items;
}
