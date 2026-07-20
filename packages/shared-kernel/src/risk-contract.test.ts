import assert from 'node:assert/strict';
import { RiskAction, RiskLevel, RiskObjectType, RiskScenario, RiskStatus } from './status';
import { riskActionMeta, riskLevelMeta, riskScenarioMeta, riskStatusMeta } from './meta';

assert.equal(riskLevelMeta[RiskLevel.High].tone, 'danger');
assert.equal(riskStatusMeta[RiskStatus.Resolved].isTerminal, true);
assert.equal(riskActionMeta[RiskAction.Review].label, '人工复核');
assert.equal(riskScenarioMeta[RiskScenario.BlacklistHit].tone, 'danger');
assert.equal(RiskObjectType.Company, 'company');
console.log('risk contract passed');
