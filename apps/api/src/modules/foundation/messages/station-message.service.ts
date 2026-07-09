import { Injectable } from '@nestjs/common';
import type { StationMessageRepositoryPort, StationMessageType } from './station-message.contracts';

@Injectable()
export class StationMessageService {
  constructor(private readonly repository: StationMessageRepositoryPort) {}

  list(userId: string) {
    return this.repository.list(userId);
  }

  unreadCount(userId: string) {
    return this.repository.unreadCount(userId);
  }

  markRead(userId: string, messageId: string) {
    return this.repository.markRead(userId, messageId);
  }

  markAllRead(userId: string) {
    return this.repository.markAllRead(userId);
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
