import { BadRequestException, Inject, Injectable, NotFoundException } from '@nestjs/common';
import type { MiniappStationMessagePageDto, MiniappStationMessagePageQueryDto } from '@nuanyi/shared-kernel';
import { StationMessageService } from '../../../foundation/messages/station-message.service';
import type { StationMessageRecord } from '../../../foundation/messages/station-message.contracts';

@Injectable()
export class MiniappMessageApplicationService {
  constructor(
    @Inject(StationMessageService)
    private readonly stationMessageService: StationMessageService,
  ) {}

  async list(
    scope: { userId: string | undefined },
    query: MiniappStationMessagePageQueryDto = {},
  ): Promise<MiniappStationMessagePageDto> {
    const page = normalizePositiveInteger(query.page, 1, 'page');
    const pageSize = normalizePositiveInteger(query.pageSize, 20, 'pageSize', 100);
    const result = await this.stationMessageService.listPage(this.requireUserId(scope.userId), { page, pageSize });

    return {
      items: result.items.map(toDto),
      pagination: {
        page,
        pageSize,
        totalItems: result.total,
        totalPages: Math.ceil(result.total / pageSize),
        hasMore: page * pageSize < result.total,
      },
    };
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

function normalizePositiveInteger(value: string | undefined, fallback: number, field: 'page' | 'pageSize', max?: number): number {
  if (value === undefined) {
    return fallback;
  }

  const parsed = Number(value);
  if (Number.isInteger(parsed) && parsed > 0 && (!max || parsed <= max)) {
    return parsed;
  }

  throw new BadRequestException(`站内消息分页参数 ${field} 不合法`);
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
