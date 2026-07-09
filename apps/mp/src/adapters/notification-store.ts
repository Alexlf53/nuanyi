import type { MessageItem } from '@/types/models';
import {
  fetchMiniappMessageUnreadCount,
  fetchMiniappMessages,
  markAllMiniappMessagesRead,
  markMiniappMessageRead,
  type MiniappMessageDto
} from './miniapp-message-api';
import { messageRuntimeCopy, messages } from './mp-fixture';

const NOTIFICATION_STORAGE_KEY = 'ny-miniapp-notifications';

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
    mockTarget: input.relatedId && (input.relatedType === 'application' || input.relatedType === 'interview')
      ? { type: 'applicationDetail', applicationId: input.relatedId, focus: input.relatedType === 'interview' ? 'interview' : undefined }
      : { type: 'messages' }
  };
}

function readLocalNotifications() {
  const raw = uni.getStorageSync(NOTIFICATION_STORAGE_KEY);
  if (!Array.isArray(raw) || raw.length === 0) {
    return messages;
  }

  return raw as MessageItem[];
}

function writeLocalNotifications(items: MessageItem[]) {
  uni.setStorageSync(NOTIFICATION_STORAGE_KEY, items);
}

function shouldUseLocalData(error: unknown) {
  return error instanceof Error && /消息/.test(error.message);
}

export function getNotificationCenter() {
  const items = readLocalNotifications();
  return {
    items,
    unreadCount: items.filter((item) => item.unread).length,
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
    writeLocalNotifications(items);
    return {
      data: {
        items,
        unreadCount,
        runtimeCopy: messageRuntimeCopy
      },
      source: 'api' as const
    };
  } catch (error) {
    if (!shouldUseLocalData(error)) {
      throw error;
    }

    const items = readLocalNotifications();
    return {
      data: {
        items,
        unreadCount: items.filter((item) => item.unread).length,
        runtimeCopy: messageRuntimeCopy
      },
      source: 'local' as const,
      notice: '消息暂时没有同步成功，已先展示当前可查看内容。'
    };
  }
}

export async function markNotificationRead(messageId: string) {
  try {
    await markMiniappMessageRead(messageId);
  } catch (error) {
    if (!shouldUseLocalData(error)) {
      throw error;
    }
  }

  const next = readLocalNotifications().map((item) => item.id === messageId ? { ...item, unread: false } : item);
  writeLocalNotifications(next);
  return next;
}

export async function markAllNotificationsRead() {
  try {
    await markAllMiniappMessagesRead();
  } catch (error) {
    if (!shouldUseLocalData(error)) {
      throw error;
    }
  }

  const next = readLocalNotifications().map((item) => ({ ...item, unread: false }));
  writeLocalNotifications(next);
  return next;
}
