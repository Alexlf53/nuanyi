import { RiskRuleDto } from '@nuanyi/shared-kernel';

import { PrismaService } from '../../../foundation/database/prisma.service';

export class AdminRiskRulePrismaRepository {
  constructor(private readonly prisma: PrismaService) {}

  async list() {
    const rows = await this.prisma.riskRule.findMany({ orderBy: { createdAt: 'desc' } });
    return rows.map(toDto);
  }

  async get(riskRuleId: string) {
    const row = await this.prisma.riskRule.findUnique({ where: { id: riskRuleId } });
    return row ? toDto(row) : null;
  }

  async create(input: Omit<RiskRuleDto, 'ruleId' | 'enabled' | 'createdAt' | 'updatedAt'>) {
    return toDto(await this.prisma.riskRule.create({ data: input }));
  }

  async update(
    riskRuleId: string,
    input: Omit<RiskRuleDto, 'ruleId' | 'code' | 'enabled' | 'createdAt' | 'updatedAt'>,
  ) {
    return toDto(await this.prisma.riskRule.update({ where: { id: riskRuleId }, data: input }));
  }

  async setEnabled(riskRuleId: string, enabled: boolean) {
    return toDto(await this.prisma.riskRule.update({ where: { id: riskRuleId }, data: { enabled } }));
  }
}

function toDto(row: {
  id: string;
  code: string;
  name: string;
  objectType: string;
  scenario: string;
  level: string;
  action: string | null;
  enabled: boolean;
  createdAt: Date;
  updatedAt: Date;
}): RiskRuleDto {
  return {
    ruleId: row.id,
    code: row.code,
    name: row.name,
    objectType: row.objectType as RiskRuleDto['objectType'],
    scenario: row.scenario as RiskRuleDto['scenario'],
    level: row.level as RiskRuleDto['level'],
    ...(row.action ? { action: row.action as RiskRuleDto['action'] } : {}),
    enabled: row.enabled,
    createdAt: row.createdAt.toISOString(),
    updatedAt: row.updatedAt.toISOString(),
  };
}
