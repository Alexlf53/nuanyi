import assert from 'node:assert/strict';
import { RiskLevel, RiskObjectType, RiskScenario, RiskStatus } from '@nuanyi/shared-kernel';
import { AdminRiskEventPrismaRepository } from '../src/modules/apps/admin/risk-events/risk-event.prisma-repository';

const rows: any[] = [];
const prisma = { riskEvent: { findMany: async () => rows, count: async () => rows.length, findUnique: async ({ where }: any) => rows.find((row) => row.id === where.id) ?? null, create: async ({ data }: any) => { const row = { id: 'risk-1', ...data, createdAt: new Date('2026-07-20T00:00:00.000Z'), updatedAt: new Date('2026-07-20T00:00:00.000Z') }; rows.push(row); return row; } } };
async function main() {
  const repository = new AdminRiskEventPrismaRepository(prisma as never);
  const created = await repository.create({ objectType: RiskObjectType.Company, objectId: 'company-1', scenario: RiskScenario.ManualReport, level: RiskLevel.Low, status: RiskStatus.Open });
  assert.equal(created.riskId, 'risk-1');
  assert.equal((await new AdminRiskEventPrismaRepository(prisma as never).get('risk-1'))?.objectId, 'company-1');
  assert.equal((await repository.list(1, 10)).total, 1);
}
void main().then(() => console.log('risk event prisma contract passed'));
