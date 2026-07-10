import { Injectable } from '@nestjs/common';
import type { StationMessageRepositoryPort, StationMessageType } from './station-message.contracts';

@Injectable()
export class StationMessageService {
  constructor(private readonly repository: StationMessageRepositoryPort) {}

  async list(userId: string) {
    return await this.repository.list(userId);
  }

  async unreadCount(userId: string) {
    return await this.repository.unreadCount(userId);
  }

  async markRead(userId: string, messageId: string) {
    return await this.repository.markRead(userId, messageId);
  }

  async markAllRead(userId: string) {
    return await this.repository.markAllRead(userId);
  }

  push(input: {
    userId: string;
    type: StationMessageType;
    title: string;
    summary: string;
    relatedType: string;
    relatedId: string;
  }) {
    return this.repository.add(input);
  }
}
