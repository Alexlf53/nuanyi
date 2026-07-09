import { createMiniappSessionHeader } from './miniapp-session';
import { mpRequest } from './mp-request';

const MINIAPP_MESSAGES_PATH = '/api/v1/miniapp/messages';

interface ApiEnvelope<T> {
  success?: boolean;
  data?: T;
  error?: {
    message?: string;
  };
}

export interface MiniappMessageDto {
  messageId: string;
  userId: string;
  type: 'delivery_progress' | 'interview' | 'system';
  title: string;
  summary: string;
  relatedType?: 'application' | 'interview' | string;
  relatedId?: string;
  readAt?: string | null;
  createdAt: string;
}

function unwrap<T>(input: ApiEnvelope<T> | T, fallbackTitle: string): T {
  if (typeof input === 'object' && input !== null && 'success' in input) {
    if (input.success === false) {
      throw new Error(input.error?.message || fallbackTitle);
    }

    return input.data as T;
  }

  return input as T;
}

export async function fetchMiniappMessages() {
  const response = await mpRequest<ApiEnvelope<MiniappMessageDto[]> | MiniappMessageDto[]>({
    path: MINIAPP_MESSAGES_PATH,
    header: createMiniappSessionHeader(),
    errorTitle: '消息加载失败'
  });

  return unwrap(response, '消息加载失败');
}

export async function fetchMiniappMessageUnreadCount() {
  const response = await mpRequest<ApiEnvelope<{ unreadCount: number }> | { unreadCount: number }>({
    path: `${MINIAPP_MESSAGES_PATH}/unread-count`,
    header: createMiniappSessionHeader(),
    errorTitle: '消息加载失败'
  });

  return unwrap(response, '消息加载失败').unreadCount;
}

export async function markMiniappMessageRead(messageId: string) {
  await mpRequest({
    path: `${MINIAPP_MESSAGES_PATH}/${encodeURIComponent(messageId)}/read`,
    method: 'POST',
    header: createMiniappSessionHeader(),
    errorTitle: '消息状态更新失败'
  });
}

export async function markAllMiniappMessagesRead() {
  await mpRequest({
    path: `${MINIAPP_MESSAGES_PATH}/read-all`,
    method: 'POST',
    header: createMiniappSessionHeader(),
    errorTitle: '消息状态更新失败'
  });
}
