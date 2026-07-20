import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const riskPageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/risk/risk-page.tsx'), 'utf8');

[
  'AdminTableActionRow',
  'AdminTableActionButton',
  'fetchRiskEvents',
  'fetchRiskRules',
  'saveRiskDisposition',
  'setRiskRuleEnabled',
  'pagination={{ current: events.pagination.page',
].forEach((requiredToken) => {
  if (!riskPageSource.includes(requiredToken)) {
    throw new Error(`risk runtime guard missing: ${requiredToken}`);
  }
});

[
  'const riskRows',
  '风控能力后续接入',
  '风险提醒',
  'disabled>查看',
].forEach((forbiddenToken) => {
  if (riskPageSource.includes(forbiddenToken)) {
    throw new Error(`risk runtime retains pending state: ${forbiddenToken}`);
  }
});

console.log('admin leads risk settings guard passed');
