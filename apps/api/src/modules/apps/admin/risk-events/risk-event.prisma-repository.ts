import { PrismaService } from '../../../foundation/database/prisma.service';
import { RiskRecordDto } from '@nuanyi/shared-kernel';

export class AdminRiskEventPrismaRepository {
  constructor(private readonly prisma: PrismaService) {}
  async list(page: number, pageSize: number) {
    const [rows, total] = await Promise.all([
      this.prisma.riskEvent.findMany({ orderBy: { createdAt: 'desc' }, skip: (page - 1) * pageSize, take: pageSize }),
      this.prisma.riskEvent.count(),
    ]);
    return { items: rows.map(toDto), total };
  }
  async get(riskId: string) {
    const row = await this.prisma.riskEvent.findUnique({ where: { id: riskId } });
    return row ? toDto(row) : null;
  }

  async create(input: Omit<RiskRecordDto, 'riskId' | 'createdAt' | 'updatedAt'>) {
    return toDto(await this.prisma.riskEvent.create({ data: input }));
  }

  async updateDisposition(input: {
    riskId: string;
    status: RiskRecordDto['status'];
    action?: RiskRecordDto['action'];
    dispositionConclusion?: NonNullable<RiskRecordDto['dispositionConclusion']>;
    dispositionNote?: string;
    dispositionByAccountId: string;
    disposedAt?: Date;
  }) {
    return toDto(await this.prisma.riskEvent.update({
      where: { id: input.riskId },
      data: {
        status: input.status,
        ...(input.action !== undefined ? { action: input.action } : {}),
        ...(input.dispositionConclusion !== undefined
          ? { dispositionConclusion: input.dispositionConclusion }
          : {}),
        ...(input.dispositionNote !== undefined ? { dispositionNote: input.dispositionNote } : {}),
        dispositionByAccountId: input.dispositionByAccountId,
        ...(input.disposedAt !== undefined ? { disposedAt: input.disposedAt } : {}),
      },
    }));
  }
}
function toDto(row: {
  id: string;
  objectType: string;
  objectId: string;
  scenario: string;
  level: string;
  status: string;
  action: string | null;
  reason: string | null;
  dispositionConclusion: string | null;
  dispositionNote: string | null;
  dispositionByAccountId: string | null;
  disposedAt: Date | null;
  createdAt: Date;
  updatedAt: Date;
}): RiskRecordDto {
  return {
    riskId: row.id,
    objectType: row.objectType as RiskRecordDto['objectType'],
    objectId: row.objectId,
    scenario: row.scenario as RiskRecordDto['scenario'],
    level: row.level as RiskRecordDto['level'],
    status: row.status as RiskRecordDto['status'],
    ...(row.action ? { action: row.action as RiskRecordDto['action'] } : {}),
    ...(row.reason ? { reason: row.reason } : {}),
    ...(row.dispositionConclusion ? {
      dispositionConclusion: row.dispositionConclusion as NonNullable<RiskRecordDto['dispositionConclusion']>,
    } : {}),
    ...(row.dispositionNote ? { dispositionNote: row.dispositionNote } : {}),
    ...(row.dispositionByAccountId ? { dispositionByAccountId: row.dispositionByAccountId } : {}),
    ...(row.disposedAt ? { disposedAt: row.disposedAt.toISOString() } : {}),
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
