import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../database/prisma.service';
import type {
  StationMessagePage,
  StationMessagePageRequest,
  StationMessageRecord,
  StationMessageRepositoryPort,
} from './station-message.contracts';

@Injectable()
export class StationMessagePrismaRepository implements StationMessageRepositoryPort {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async list(userId: string) {
    const rows = await this.prisma.stationMessage.findMany({ where: { userId }, orderBy: [{ createdAt: 'desc' }, { id: 'desc' }] });
    return rows.map(toRecord);
  }

  async listPage(userId: string, request: StationMessagePageRequest): Promise<StationMessagePage> {
    const [rows, total] = await Promise.all([
      this.prisma.stationMessage.findMany({
        where: { userId },
        orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
        skip: (request.page - 1) * request.pageSize,
        take: request.pageSize,
      }),
      this.prisma.stationMessage.count({ where: { userId } }),
    ]);

    return { items: rows.map(toRecord), total };
  }

  unreadCount(userId: string) {
    return this.prisma.stationMessage.count({ where: { userId, readAt: null } });
  }

  async markRead(userId: string, messageId: string) {
    const row = await this.prisma.stationMessage.findFirst({ where: { id: messageId, userId } });
    if (!row) throw new Error('Station message not found');
    if (row.readAt) return toRecord(row);
    return toRecord(await this.prisma.stationMessage.update({ where: { id: messageId }, data: { readAt: new Date() } }));
  }

  async markAllRead(userId: string) {
    const result = await this.prisma.stationMessage.updateMany({ where: { userId, readAt: null }, data: { readAt: new Date() } });
    return result.count;
  }

  async add(message: Omit<StationMessageRecord, 'messageId' | 'createdAt'>) {
    return toRecord(await this.prisma.stationMessage.create({
      data: { userId: message.userId, type: message.type, title: message.title, summary: message.summary, relatedType: message.relatedType, relatedId: message.relatedId, readAt: message.readAt ? new Date(message.readAt) : null },
    }));
  }
}

function toRecord(row: { id: string; userId: string; type: string; title: string; summary: string; relatedType: string; relatedId: string; readAt: Date | null; createdAt: Date }): StationMessageRecord {
  return { messageId: row.id, userId: row.userId, type: row.type as StationMessageRecord['type'], title: row.title, summary: row.summary, relatedType: row.relatedType, relatedId: row.relatedId, readAt: row.readAt?.toISOString(), createdAt: row.createdAt.toISOString() };
}
