import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import type { StationMessageRecord } from '../../../foundation/messages/station-message.contracts';

@Injectable()
export class MiniappMessageApplicationService {
  constructor(
    @Inject(StationMessageService)
    private readonly stationMessageService: StationMessageService,
  ) {}

  async list(scope: { userId: string | undefined }) {
    return (await this.stationMessageService.list(this.requireUserId(scope.userId))).map(toDto);
  }

  async unreadCount(scope: { userId: string | undefined }) {
    return {
      unreadCount: await this.stationMessageService.unreadCount(this.requireUserId(scope.userId)),
    };
  }

  async markRead(scope: { userId: string | undefined }, messageId: string) {
    try {
      return toDto(await this.stationMessageService.markRead(this.requireUserId(scope.userId), messageId));
    } catch (error) {
      if (error instanceof Error && error.message === 'Station message not found') {
        throw new NotFoundException('站内消息不存在');
      }
      throw new BadRequestException('站内消息读取失败');
    }
  }

  async markAllRead(scope: { userId: string | undefined }) {
    return {
      updatedCount: await this.stationMessageService.markAllRead(this.requireUserId(scope.userId)),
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
