import assert from 'node:assert/strict';
import { BadRequestException } from '@nestjs/common';
import {
  RiskAction,
  RiskDispositionConclusion,
  RiskLevel,
  RiskObjectType,
  RiskScenario,
  RiskStatus,
} from '@nuanyi/shared-kernel';

import { AdminRiskEventApplicationService } from '../src/modules/apps/admin/risk-events/risk-event.application-service';
import { AdminRiskEventPrismaRepository } from '../src/modules/apps/admin/risk-events/risk-event.prisma-repository';
import { AdminRiskRuleApplicationService } from '../src/modules/apps/admin/risk-events/risk-rule.application-service';
import { AdminRiskRulePrismaRepository } from '../src/modules/apps/admin/risk-events/risk-rule.prisma-repository';
import { InProcessAuditLogWriter } from '../src/modules/foundation/audit-log/audit-log-writer';
import { AdminSessionService } from '../src/modules/foundation/auth/admin-session.service';
import { HeaderSessionAdapter } from '../src/modules/foundation/auth/session-adapter';

const rows: Array<Record<string, unknown>> = [];
const rules: Array<Record<string, unknown>> = [];

const prisma = {
  riskEvent: {
    findMany: async () => rows,
    count: async () => rows.length,
    findUnique: async ({ where }: { where: { id: string } }) => rows.find((row) => row.id === where.id) ?? null,
    create: async ({ data }: { data: Record<string, unknown> }) => {
      const row = {
        id: 'risk-rule-disposition-1',
        ...data,
        action: data.action ?? null,
        reason: data.reason ?? null,
        dispositionConclusion: null,
        dispositionNote: null,
        dispositionByAccountId: null,
        disposedAt: null,
        createdAt: new Date('2026-07-20T00:00:00.000Z'),
        updatedAt: new Date('2026-07-20T00:00:00.000Z'),
      };
      rows.push(row);
      return row;
    },
    update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
      const row = rows.find((item) => item.id === where.id);
      if (!row) throw new Error('risk event missing');
      Object.assign(row, data, { updatedAt: new Date('2026-07-20T00:01:00.000Z') });
      return row;
    },
  },
  riskRule: {
    findMany: async () => rules,
    findUnique: async ({ where }: { where: { id?: string; code?: string } }) =>
      rules.find((row) => row.id === where.id || row.code === where.code) ?? null,
    create: async ({ data }: { data: Record<string, unknown> }) => {
      const row = {
        id: 'risk-rule-1',
        enabled: true,
        ...data,
        action: data.action ?? null,
        createdAt: new Date('2026-07-20T00:00:00.000Z'),
        updatedAt: new Date('2026-07-20T00:00:00.000Z'),
      };
      rules.push(row);
      return row;
    },
    update: async ({ where, data }: { where: { id: string }; data: Record<string, unknown> }) => {
      const row = rules.find((item) => item.id === where.id);
      if (!row) throw new Error('risk rule missing');
      Object.assign(row, data, { updatedAt: new Date('2026-07-20T00:01:00.000Z') });
      return row;
    },
  },
};

async function main() {
  const sessions = new AdminSessionService(new HeaderSessionAdapter());
  const context = sessions.resolve({ accountId: 'risk-rule-admin' }).requestContext;
  const audit = new InProcessAuditLogWriter();
  const eventRepository = new AdminRiskEventPrismaRepository(prisma as never);
  const eventService = new AdminRiskEventApplicationService(eventRepository, sessions, audit);
  const ruleService = new AdminRiskRuleApplicationService(
    new AdminRiskRulePrismaRepository(prisma as never),
    sessions,
    audit,
  );

  const rule = await ruleService.create(context, {
    code: 'manual-company-report',
    name: '人工企业风险上报',
    objectType: RiskObjectType.Company,
    scenario: RiskScenario.ManualReport,
    level: RiskLevel.High,
    action: RiskAction.Review,
  });
  assert.equal(rule.enabled, true);
  assert.equal((await new AdminRiskRulePrismaRepository(prisma as never).get(rule.ruleId))?.code, rule.code);

  const updatedRule = await ruleService.update(context, rule.ruleId, {
    name: '人工企业风险上报（已更新）',
    objectType: RiskObjectType.Company,
    scenario: RiskScenario.ManualReport,
    level: RiskLevel.Low,
    action: RiskAction.Tag,
  });
  assert.equal(updatedRule.name, '人工企业风险上报（已更新）');
  assert.equal(updatedRule.action, RiskAction.Tag);

  const disabledRule = await ruleService.setEnabled(context, rule.ruleId, false);
  assert.equal(disabledRule.enabled, false);
  assert.equal((await ruleService.list(context))[0].enabled, false);

  const event = await eventService.create(context, {
    objectType: RiskObjectType.Company,
    objectId: 'company-risk-rule-1',
    scenario: RiskScenario.ManualReport,
    level: RiskLevel.High,
    status: RiskStatus.Open,
  });
  await assert.rejects(
    () => eventService.disposition(context, event.riskId, {
      status: RiskStatus.Resolved,
      conclusion: RiskDispositionConclusion.Dismissed,
    }),
    BadRequestException,
  );
  const processing = await eventService.disposition(context, event.riskId, {
    status: RiskStatus.Processing,
    note: '已转人工复核',
  });
  assert.equal(processing.status, RiskStatus.Processing);
  const resolved = await eventService.disposition(context, event.riskId, {
    status: RiskStatus.Resolved,
    conclusion: RiskDispositionConclusion.Confirmed,
    action: RiskAction.Block,
    note: '确认风险并阻断',
  });
  assert.equal(resolved.dispositionConclusion, RiskDispositionConclusion.Confirmed);
  assert.equal(resolved.dispositionNote, '确认风险并阻断');
  assert.equal(resolved.status, RiskStatus.Resolved);
  assert.equal((await new AdminRiskEventPrismaRepository(prisma as never).get(event.riskId))?.status, RiskStatus.Resolved);
  assert.equal(audit.listEnvelopes().some((item) => item.beforeStatus === RiskStatus.Processing && item.afterStatus === RiskStatus.Resolved), true);
  await assert.rejects(
    () => eventService.disposition(context, event.riskId, {
      status: RiskStatus.Dismissed,
      conclusion: RiskDispositionConclusion.Dismissed,
    }),
    BadRequestException,
  );
}

void main().then(() => console.log('risk rule disposition contract passed'));
