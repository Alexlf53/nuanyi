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
  async get(riskId: string) { const row = await this.prisma.riskEvent.findUnique({ where: { id: riskId } }); return row ? toDto(row) : null; }
  async create(input: Omit<RiskRecordDto, 'riskId' | 'createdAt' | 'updatedAt'>) { return toDto(await this.prisma.riskEvent.create({ data: input })); }
}
function toDto(row: { id: string; objectType: string; objectId: string; scenario: string; level: string; status: string; action: string | null; reason: string | null; createdAt: Date; updatedAt: Date }): RiskRecordDto {
  return { riskId: row.id, objectType: row.objectType as RiskRecordDto['objectType'], objectId: row.objectId, scenario: row.scenario as RiskRecordDto['scenario'], level: row.level as RiskRecordDto['level'], status: row.status as RiskRecordDto['status'], ...(row.action ? { action: row.action as RiskRecordDto['action'] } : {}), ...(row.reason ? { reason: row.reason } : {}), createdAt: row.createdAt.toISOString(), updatedAt: row.updatedAt.toISOString() };
}
