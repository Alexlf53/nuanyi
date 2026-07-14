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

export interface MiniappMessageQuery {
  cursor?: string;
  page?: number;
  limit?: number;
  pageSize?: number;
}

export interface MiniappMessagePagination {
  supported: boolean;
  nextCursor?: string;
  nextPage?: number;
  page?: number;
  pageSize?: number;
  total?: number;
  hasMore: boolean;
  limit: number;
}

export interface MiniappMessagePage {
  items: MiniappMessageDto[];
  pagination: MiniappMessagePagination;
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

function toMessagePage(input: unknown, limit: number): MiniappMessagePage {
  if (Array.isArray(input)) {
    return {
      items: input as MiniappMessageDto[],
      pagination: { supported: false, hasMore: false, limit },
    };
  }

  if (!input || typeof input !== 'object' || !('items' in input) || !Array.isArray(input.items)) {
    throw new Error('消息分页响应格式无效');
  }

  const response = input as {
    items: MiniappMessageDto[];
    nextCursor?: unknown;
    nextPage?: unknown;
    page?: unknown;
    pageSize?: unknown;
    total?: unknown;
    hasMore?: unknown;
    pagination?: { nextCursor?: unknown; nextPage?: unknown; page?: unknown; pageSize?: unknown; total?: unknown; hasMore?: unknown };
  };
  const pagination = response.pagination ?? response;
  const hasMetadata = 'pagination' in response || 'nextCursor' in response || 'nextPage' in response || 'page' in response || 'pageSize' in response || 'total' in response || 'hasMore' in response;
  const nextCursor = typeof pagination.nextCursor === 'string' && pagination.nextCursor ? pagination.nextCursor : undefined;
  const page = typeof pagination.page === 'number' ? pagination.page : undefined;
  const pageSize = typeof pagination.pageSize === 'number' ? pagination.pageSize : undefined;
  const total = typeof pagination.total === 'number' ? pagination.total : undefined;
  const nextPage = typeof pagination.nextPage === 'number' ? pagination.nextPage : undefined;
  const hasMore = typeof pagination.hasMore === 'boolean'
    ? pagination.hasMore
    : Boolean(nextCursor) || Boolean(page && pageSize && total && page * pageSize < total);

  return {
    items: response.items,
    pagination: {
      supported: hasMetadata,
      nextCursor,
      nextPage: nextPage ?? (page && hasMore ? page + 1 : undefined),
      page,
      pageSize,
      total,
      hasMore: hasMetadata && hasMore,
      limit,
    },
  };
}

export async function fetchMiniappMessagePage(query: MiniappMessageQuery = {}): Promise<MiniappMessagePage> {
  const limit = query.limit ?? query.pageSize ?? 20;
  const response = await mpRequest<ApiEnvelope<MiniappMessageDto[] | Omit<MiniappMessagePage, 'pagination'> & { pagination?: { nextCursor?: string; hasMore?: boolean } }> | MiniappMessageDto[]>({
    path: MINIAPP_MESSAGES_PATH,
    data: {
      ...(query.cursor ? { cursor: query.cursor, limit } : { page: query.page ?? 1, pageSize: query.pageSize ?? limit }),
    },
    header: createMiniappSessionHeader(),
    errorTitle: '消息加载失败'
  });

  return toMessagePage(unwrap(response, '消息加载失败'), limit);
}

export async function fetchMiniappMessages(query: MiniappMessageQuery = {}) {
  return (await fetchMiniappMessagePage(query)).items;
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
