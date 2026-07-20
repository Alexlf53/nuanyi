import { Inject, Injectable } from '@nestjs/common';
import { PrismaService } from '../../../foundation/database/prisma.service';

export interface SystemConfigStoredRecord {
  key: string;
  value: unknown;
  updatedAt: string;
  updatedByAccountId?: string;
}

@Injectable()
export class AdminSystemConfigPrismaRepository {
  constructor(@Inject(PrismaService) private readonly prisma: PrismaService) {}

  async list() {
    const rows = await this.prisma.systemConfig.findMany({ orderBy: { updatedAt: 'desc' } });
    return rows.map(toRecord);
  }

  async get(key: string) {
    const row = await this.prisma.systemConfig.findUnique({ where: { key } });
    return row ? toRecord(row) : null;
  }

  async save(input: { key: string; value: unknown; updatedByAccountId: string }) {
    const current = await this.get(input.key);
    if (current && JSON.stringify(current.value) === JSON.stringify(input.value)) {
      return { item: current, changed: false };
    }

    const row = current
      ? await this.prisma.systemConfig.update({
        where: { key: input.key },
        data: { value: input.value as never, updatedByAccountId: input.updatedByAccountId },
      })
      : await this.prisma.systemConfig.create({
        data: { key: input.key, value: input.value as never, updatedByAccountId: input.updatedByAccountId },
      });

    return { item: toRecord(row), changed: true };
  }
}

function toRecord(row: {
  key: string;
  value: unknown;
  updatedAt: Date;
  updatedByAccountId: string | null;
}): SystemConfigStoredRecord {
  return {
    key: row.key,
    value: row.value,
    updatedAt: row.updatedAt.toISOString(),
    ...(row.updatedByAccountId ? { updatedByAccountId: row.updatedByAccountId } : {}),
  };
}
