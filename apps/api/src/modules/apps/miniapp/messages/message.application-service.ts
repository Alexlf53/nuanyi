import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import type { StationMessageRecord } from '../../../foundation/messages/station-message.contracts';

@Injectable()
export class MiniappMessageApplicationService {
  constructor(
    @Inject(StationMessageService)
    private readonly stationMessageService: StationMessageService,
  ) {}

  list(scope: { userId: string | undefined }) {
    return this.stationMessageService.list(this.requireUserId(scope.userId)).map(toDto);
  }

  unreadCount(scope: { userId: string | undefined }) {
    return {
      unreadCount: this.stationMessageService.unreadCount(this.requireUserId(scope.userId)),
    };
  }

  markRead(scope: { userId: string | undefined }, messageId: string) {
    try {
      return toDto(this.stationMessageService.markRead(this.requireUserId(scope.userId), messageId));
    } catch (error) {
      if (error instanceof Error && error.message === 'Station message not found') {
        throw new NotFoundException('站内消息不存在');
      }
      throw new BadRequestException('站内消息读取失败');
    }
  }

  markAllRead(scope: { userId: string | undefined }) {
    return {
      updatedCount: this.stationMessageService.markAllRead(this.requireUserId(scope.userId)),
    };
  }

  push(input: {
    userId: string;
    type: StationMessageRecord['type'];
    title: string;
    summary: string;
    relatedType: string;
    relatedId: string;
  }) {
    return this.stationMessageService.push(input);
  }

  private requireUserId(userId: string | undefined) {
    const normalized = userId?.trim();
    if (!normalized) {
      throw new BadRequestException('小程序用户标识不能为空');
    }
    return normalized;
  }
}

function toDto(message: StationMessageRecord) {
  return {
    messageId: message.messageId,
    userId: message.userId,
    type: message.type,
    title: message.title,
    summary: message.summary,
    relatedType: message.relatedType,
    relatedId: message.relatedId,
    readAt: message.readAt,
    createdAt: message.createdAt,
  };
}
