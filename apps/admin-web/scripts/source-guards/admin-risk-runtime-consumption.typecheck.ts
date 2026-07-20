import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();
const page = readFileSync(join(projectRoot, 'src/features/platform-pages/risk/risk-page.tsx'), 'utf8');
const client = readFileSync(join(projectRoot, 'src/features/platform-pages/risk/admin-risk-client.ts'), 'utf8');

[
  'fetchRiskEvents',
  'fetchRiskEvent',
  'saveRiskDisposition',
  'fetchRiskRules',
  'createRiskRule',
  'updateRiskRule',
  'setRiskRuleEnabled',
  'pagination={{ current: events.pagination.page',
  '风险事件详情与人工处置',
  '规则配置',
  'getDispositionStatusOptions',
  'event.status === RiskStatus.Open',
].forEach((token) => {
  if (!page.includes(token)) throw new Error(`risk runtime page missing: ${token}`);
});

if (
  page.includes('event.status === RiskStatus.Open ? RiskStatus.Processing : event.status')
  || !page.includes('status !== currentStatus')
) {
  throw new Error('processing risk event must require a different disposition status');
}

[
  '/admin/risk-events?',
  '/admin/risk-events/${encodeURIComponent(riskId)}',
  '/disposition',
  '/admin/risk-rules',
  '/enabled',
  "basePath: RISK_API_BASE_PATH",
  'includeAdminSessionHeader: true',
].forEach((token) => {
  if (!client.includes(token)) throw new Error(`risk api client missing: ${token}`);
});

[
  'const riskRows',
  '风控能力后续接入',
  '风险提醒',
  'disabled>查看',
].forEach((token) => {
  if (page.includes(token)) throw new Error(`risk runtime must not retain pending or browser pagination state: ${token}`);
});

console.log('admin risk runtime consumption guard passed');
