import assert from 'node:assert/strict';
import { RiskLevel, RiskObjectType, RiskScenario, RiskStatus } from '@nuanyi/shared-kernel';

import { AdminRiskEventPrismaRepository } from '../src/modules/apps/admin/risk-events/risk-event.prisma-repository';

const rows: Array<Record<string, unknown>> = [];
let nextId = 1;

const prisma = {
  riskEvent: {
    findMany: async ({ skip, take }: { skip: number; take: number }) =>
      [...rows]
        .sort((left, right) => Number(right.createdAt) - Number(left.createdAt))
        .slice(skip, skip + take),
    count: async () => rows.length,
    findUnique: async ({ where }: { where: { id: string } }) =>
      rows.find((row) => row.id === where.id) ?? null,
    create: async ({ data }: { data: Record<string, unknown> }) => {
      const timestamp = new Date(`2026-07-20T00:00:0${nextId}.000Z`);
      const row = {
        id: `risk-${nextId++}`,
        ...data,
        action: data.action ?? null,
        reason: data.reason ?? null,
        createdAt: timestamp,
        updatedAt: timestamp,
      };
      rows.push(row);
      return row;
    },
  },
};

async function main() {
  const repository = new AdminRiskEventPrismaRepository(prisma as never);
  const first = await repository.create({
    objectType: RiskObjectType.Company,
    objectId: 'company-1',
    scenario: RiskScenario.ManualReport,
    level: RiskLevel.Low,
    status: RiskStatus.Open,
  });
  const second = await repository.create({
    objectType: RiskObjectType.Application,
    objectId: 'application-1',
    scenario: RiskScenario.ProhibitedContent,
    level: RiskLevel.High,
    status: RiskStatus.Processing,
  });

  assert.equal(first.action, undefined);
  assert.equal(
    (await new AdminRiskEventPrismaRepository(prisma as never).get(first.riskId))?.objectId,
    'company-1',
  );

  const pageOne = await repository.list(1, 1);
  const pageTwo = await repository.list(2, 1);
  assert.equal(pageOne.total, 2);
  assert.deepEqual(pageOne.items.map((item) => item.riskId), [second.riskId]);
  assert.deepEqual(pageTwo.items.map((item) => item.riskId), [first.riskId]);
}

void main().then(() => console.log('risk event prisma contract passed'));
