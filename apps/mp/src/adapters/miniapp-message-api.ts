import type {
  MiniappStationMessageDto,
  MiniappStationMessagePageDto,
} from '@nuanyi/shared-kernel';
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

export type MiniappMessageDto = MiniappStationMessageDto;
export type MiniappMessagePagination = MiniappStationMessagePageDto['pagination'];
export type MiniappMessagePage = MiniappStationMessagePageDto;

export interface MiniappMessageQuery {
  page?: number;
  pageSize?: number;
}

function unwrap<T>(input: ApiEnvelope<T>, fallbackTitle: string): T {
  if (input.success === false) {
    throw new Error(input.error?.message || fallbackTitle);
  }

  if (input.data === undefined) {
    throw new Error(fallbackTitle);
  }

  return input.data;
}

function parseMessagePage(input: MiniappMessagePage): MiniappMessagePage {
  const { items, pagination } = input;
  const hasValidPagination = Number.isInteger(pagination?.page)
    && Number.isInteger(pagination.pageSize)
    && Number.isInteger(pagination.totalItems)
    && Number.isInteger(pagination.totalPages)
    && typeof pagination.hasMore === 'boolean';

  if (!Array.isArray(items) || !hasValidPagination) {
    throw new Error('消息分页响应格式无效');
  }

  return input;
}

export async function fetchMiniappMessagePage(query: MiniappMessageQuery = {}): Promise<MiniappMessagePage> {
  const response = await mpRequest<ApiEnvelope<MiniappMessagePage>>({
    path: MINIAPP_MESSAGES_PATH,
    auth: 'protected',
    data: {
      page: query.page ?? 1,
      pageSize: query.pageSize ?? 20,
    },
    header: createMiniappSessionHeader(),
    errorTitle: '消息加载失败',
  });

  return parseMessagePage(unwrap(response, '消息加载失败'));
}

export async function fetchMiniappMessageUnreadCount() {
  const response = await mpRequest<ApiEnvelope<{ unreadCount: number }>>({
    path: `${MINIAPP_MESSAGES_PATH}/unread-count`,
    auth: 'protected',
    header: createMiniappSessionHeader(),
    errorTitle: '消息加载失败',
  });

  return unwrap(response, '消息加载失败').unreadCount;
}

export async function markMiniappMessageRead(messageId: string) {
  await mpRequest({
    path: `${MINIAPP_MESSAGES_PATH}/${encodeURIComponent(messageId)}/read`,
    auth: 'protected',
    method: 'POST',
    header: createMiniappSessionHeader(),
    errorTitle: '消息状态更新失败',
  });
}

export async function markAllMiniappMessagesRead() {
  await mpRequest({
    path: `${MINIAPP_MESSAGES_PATH}/read-all`,
    auth: 'protected',
    method: 'POST',
    header: createMiniappSessionHeader(),
    errorTitle: '消息状态更新失败',
  });
}
