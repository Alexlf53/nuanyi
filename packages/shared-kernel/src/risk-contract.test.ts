import assert from 'node:assert/strict';
import { RiskAction, RiskDispositionConclusion, RiskLevel, RiskObjectType, RiskScenario, RiskStatus } from './status';
import { riskActionMeta, riskDispositionConclusionMeta, riskLevelMeta, riskScenarioMeta, riskStatusMeta } from './meta';
import type { RiskRecordDto } from './contracts';

assert.equal(riskLevelMeta[RiskLevel.High].tone, 'danger');
assert.equal(riskStatusMeta[RiskStatus.Resolved].isTerminal, true);
assert.equal(riskActionMeta[RiskAction.Review].label, '人工复核');
assert.equal(riskDispositionConclusionMeta[RiskDispositionConclusion.Confirmed].label, '确认风险');
assert.equal(riskScenarioMeta[RiskScenario.BlacklistHit].tone, 'danger');
assert.equal(RiskObjectType.Company, 'company');
const openRisk: RiskRecordDto = {
  riskId: 'risk-open-1', objectType: RiskObjectType.Company, objectId: 'company-1',
  scenario: RiskScenario.ManualReport, level: RiskLevel.Low, status: RiskStatus.Open,
  createdAt: '2026-07-20T00:00:00.000Z', updatedAt: '2026-07-20T00:00:00.000Z',
};
assert.equal(openRisk.action, undefined);
console.log('risk contract passed');
