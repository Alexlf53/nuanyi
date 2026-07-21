import type {
  StationMessagePage,
  StationMessagePageRequest,
  StationMessageRecord,
  StationMessageRepositoryPort,
} from './station-message.contracts';

export class StationMessageRepository implements StationMessageRepositoryPort {
  private readonly messages = new Map<string, StationMessageRecord>([
    [
      'message-seed-1',
      {
        messageId: 'message-seed-1',
        userId: 'user-demo-1',
        type: 'delivery_progress',
        title: '投递进展更新',
        summary: '您投递的客服专员职位已进入新阶段。',
        relatedType: 'application',
        relatedId: 'application-demo-1',
        createdAt: '2026-07-09T09:00:00.000Z',
      },
    ],
    [
      'message-seed-2',
      {
        messageId: 'message-seed-2',
        userId: 'user-demo-1',
        type: 'delivery_progress',
        title: '企业已查看您的简历',
        summary: '暖益科技有限公司已查看您投递的客服专员简历。',
        relatedType: 'application',
        relatedId: 'application-demo-1',
        createdAt: '2026-07-09T08:30:00.000Z',
      },
    ],
  ]);

  async list(userId: string): Promise<StationMessageRecord[]> {
    return [...this.messages.values()]
      .filter((item) => item.userId === userId)
      .sort(compareStationMessages);
  }

  async listPage(userId: string, request: StationMessagePageRequest): Promise<StationMessagePage> {
    const messages = await this.list(userId);
    const start = (request.page - 1) * request.pageSize;

    return {
      items: messages.slice(start, start + request.pageSize),
      total: messages.length,
    };
  }

  async unreadCount(userId: string): Promise<number> {
    return (await this.list(userId)).filter((item) => !item.readAt).length;
  }

  markRead(userId: string, messageId: string): StationMessageRecord {
    const current = this.messages.get(messageId);
    if (!current || current.userId !== userId) {
      throw new Error('Station message not found');
    }
    if (current.readAt) {
      return current;
    }
    const next = { ...current, readAt: new Date().toISOString() };
    this.messages.set(messageId, next);
    return next;
  }

  async markAllRead(userId: string): Promise<number> {
    const ids = (await this.list(userId)).filter((item) => !item.readAt).map((item) => item.messageId);
    for (const id of ids) {
      this.markRead(userId, id);
    }
    return ids.length;
  }

  add(message: Omit<StationMessageRecord, 'messageId' | 'createdAt'>): StationMessageRecord {
    const created = {
      ...message,
      messageId: `message-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
      createdAt: new Date().toISOString(),
    };
    this.messages.set(created.messageId, created);
    return created;
  }
}

function compareStationMessages(left: StationMessageRecord, right: StationMessageRecord): number {
  const createdAtOrder = right.createdAt.localeCompare(left.createdAt);
  return createdAtOrder === 0 ? right.messageId.localeCompare(left.messageId) : createdAtOrder;
}
