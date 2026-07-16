import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const projectRoot = process.cwd();

const sourceFiles = {
  loginPage: 'src/app/login/page.tsx',
  dashboardApi: 'src/features/platform-pages/dashboard/dashboard-api.ts',
  riskPage: 'src/features/platform-pages/risk/risk-page.tsx',
  candidatesPage: 'src/features/platform-pages/candidates/candidates-page.tsx',
  candidatePoolApi: 'src/features/platform-pages/candidates/candidate-pool-api.ts',
  interviewsPage: 'src/features/platform-pages/interviews/interviews-page.tsx',
  interviewMapper: 'src/features/platform-pages/interviews/interview-admin-mapper.ts',
  leadsPage: 'src/features/platform-pages/leads/leads-page.tsx',
  leadPoolPageConfig: 'src/features/platform-pages/leads/lead-pool-page-config.tsx',
  leadPoolDetailPanel: 'src/features/platform-pages/leads/lead-pool-detail-panel.tsx',
  leadPoolMapper: 'src/features/platform-pages/leads/lead-pool-mapper.ts',
  leadPoolActionDialogs: 'src/features/platform-pages/leads/lead-pool-action-dialogs.tsx',
  officialLeadsPage: 'src/features/platform-pages/official-leads/official-leads-page.tsx',
  officialLeadsMapper: 'src/features/platform-pages/official-leads/official-leads-mapper.ts',
} as const;

const sources = Object.fromEntries(
  Object.entries(sourceFiles).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof sourceFiles, string>;

[
  ['login highlights', sources.loginPage, '公司入驻审核'],
  ['dashboard summary title', sources.dashboardApi, "title: '公司入驻审核'"],
  ['dashboard summary description', sources.dashboardApi, "description: '待处理公司入驻审核'"],
  ['risk tab label', sources.riskPage, "label: '公司资质'"],
  ['candidates company tab', sources.candidatesPage, "label: '公司'"],
  ['candidate detail labels', sources.candidatePoolApi, "label: '公司名称'"],
  ['interview company label', sources.interviewsPage, "['公司', 'companyName']"],
  ['interview source label', sources.interviewMapper, "return '公司';"],
  ['lead company filter', sources.leadsPage, 'label="公司名称"'],
  ['lead list company column', sources.leadPoolPageConfig, "title: '公司名称'"],
  ['lead detail company label', sources.leadPoolDetailPanel, 'label="公司"'],
  ['lead action target company label', sources.leadPoolActionDialogs, "{ label: '公司', value: 'enterprise' }"],
  ['official leads company column', sources.officialLeadsPage, "title: '公司名称'"],
  ['official leads fallback name', sources.officialLeadsMapper, '未命名公司'],
].forEach(([label, source, token]) => {
  if (!(source as string).includes(token as string)) {
    throw new Error(`Secondary admin company copy missing token for ${label}: ${token}`);
  }
});

[
  ['login generic enterprise copy', sources.loginPage, /企业入驻审核/u],
  ['dashboard generic enterprise copy', sources.dashboardApi, /企业入驻审核/u],
  ['risk generic enterprise copy', sources.riskPage, /企业资质/u],
  ['candidates generic enterprise copy', sources.candidatesPage, /企业(?!已查看|反馈不匹配|邀约)/u],
  ['candidate api generic enterprise copy', sources.candidatePoolApi, /企业(?!已查看|反馈不匹配|邀约)/u],
  ['interviews generic enterprise copy', sources.interviewsPage, /企业(?!已查看|反馈不匹配|邀约)/u],
  ['interview mapper generic enterprise copy', sources.interviewMapper, /企业(?!已查看|反馈不匹配|邀约)/u],
  ['leads generic enterprise copy', sources.leadsPage, /企业名称/u],
  ['lead page config generic enterprise copy', sources.leadPoolPageConfig, /企业名称/u],
  ['lead detail generic enterprise copy', sources.leadPoolDetailPanel, /label="企业"/u],
  ['lead mapper generic enterprise copy', sources.leadPoolMapper, /未命名企业|return '企业'/u],
  ['lead action dialogs generic enterprise copy', sources.leadPoolActionDialogs, /\{ label: '企业', value: 'enterprise' \}/u],
  ['official leads generic enterprise copy', sources.officialLeadsPage, /企业名称|includes\('企业'\)/u],
  ['official leads mapper generic enterprise copy', sources.officialLeadsMapper, /未命名企业/u],
].forEach(([label, source, pattern]) => {
  if ((pattern as RegExp).test(source as string)) {
    throw new Error(`Secondary admin company copy must not keep stale enterprise wording in ${label}`);
  }
});

console.log('admin company secondary copy guard passed');
