import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const riskPageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/risk/risk-page.tsx'), 'utf8');
const rolesPageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/settings/roles-page.tsx'), 'utf8');
const logsPageSource = readFileSync(join(projectRoot, 'src/features/platform-pages/settings/logs-page.tsx'), 'utf8');
const configsPageSource = readFileSync(
  join(projectRoot, 'src/features/platform-pages/settings/configs-page.tsx'),
  'utf8',
);

[
  ['risk-page.tsx', riskPageSource],
  ['roles-page.tsx', rolesPageSource],
  ['logs-page.tsx', logsPageSource],
  ['configs-page.tsx', configsPageSource],
].forEach(([fileName, source]) => {
  if (!source.includes('FilterCard')) {
    throw new Error(`${fileName} must use the shared FilterCard for search areas.`);
  }

  if (!source.includes('locale={{ emptyText:')) {
    throw new Error(`${fileName} must provide a safe Chinese table empty state.`);
  }
});

[
  ['roles-page.tsx', rolesPageSource],
  ['logs-page.tsx', logsPageSource],
  ['configs-page.tsx', configsPageSource],
].forEach(([fileName, source]) => {
  if (!source.includes('AdminTableActionRow') || !source.includes('AdminTableActionButton')) {
    throw new Error(`${fileName} must use AdminTableActionRow and AdminTableActionButton for table actions.`);
  }
});

if (!riskPageSource.includes('AdminTableActionRow') || !riskPageSource.includes('AdminTableActionButton')) {
  throw new Error('risk-page.tsx must use AdminTableActionRow and AdminTableActionButton for table actions.');
}

[
  '风控能力后续接入',
  '暂不代表真实风险复核数据',
  '不会反向写入企业入驻主状态机',
  'const riskRows: RiskRow[] = []',
].forEach((requiredToken) => {
  if (!riskPageSource.includes(requiredToken)) {
    throw new Error(`Risk page pending shell guard is missing: ${requiredToken}`);
  }
});

[
  'risk_review',
  '企业入驻风控复核',
  '>复核<',
  '待复核',
  '需确认',
].forEach((forbiddenToken) => {
  if (riskPageSource.includes(forbiddenToken)) {
    throw new Error(`Risk page must not expose enterprise onboarding risk-review main flow: ${forbiddenToken}`);
  }
});

[
  '操作日志只做展示',
  '不能反向驱动业务状态',
].forEach((requiredToken) => {
  if (!logsPageSource.includes(requiredToken)) {
    throw new Error(`Settings logs page must keep display-only boundary: ${requiredToken}`);
  }
});

[
  'setLeadStatus',
  'setAuditStatus',
  '日志驱动',
].forEach((forbiddenToken) => {
  if (logsPageSource.includes(forbiddenToken)) {
    throw new Error(`Settings logs page must not drive business state: ${forbiddenToken}`);
  }
});

[
  'enableThirdPartyVerification：关闭（P0 默认关闭）',
  'enablePlatformAudit：开启，平台继续人工审核',
  '企业入驻审核',
].forEach((requiredToken) => {
  if (!configsPageSource.includes(requiredToken)) {
    throw new Error(`Settings config page must keep onboarding config wording: ${requiredToken}`);
  }
});
