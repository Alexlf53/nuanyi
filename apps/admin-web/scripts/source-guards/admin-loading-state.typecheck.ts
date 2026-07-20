import { readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const projectRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');

const files = {
  shell: 'src/features/admin-shell.tsx',
  dashboard: 'src/features/platform-pages/dashboard/dashboard-page.tsx',
  leads: 'src/features/platform-pages/leads/leads-page.tsx',
  leadDetail: 'src/features/platform-pages/leads/lead-pool-detail-drawer.tsx',
  roles: 'src/features/platform-pages/settings/roles-page.tsx',
  companyMembers: 'src/features/platform-pages/members/company-members-page.tsx',
  disabledMembers: 'src/features/platform-pages/members/disabled-members-page.tsx',
  sharedLoading: 'src/features/platform-pages/shared/admin-loading-state.tsx',
} as const;

const sources = Object.fromEntries(
  Object.entries(files).map(([key, file]) => [key, readFileSync(join(projectRoot, file), 'utf8')]),
) as Record<keyof typeof files, string>;

if (!sources.sharedLoading.includes('AdminInlineLoadingState') || !sources.sharedLoading.includes('AdminCardLoadingSkeleton')) {
  throw new Error('shared admin loading components must exist');
}

[
  ['shell', 'AdminInlineLoadingState'],
  ['dashboard', 'AdminCardLoadingSkeleton'],
  ['dashboard', 'AdminPanelLoadingCard'],
  ['leads', 'AdminInlineLoadingState'],
  ['leadDetail', 'AdminCardLoadingSkeleton'],
  ['roles', 'AdminInlineLoadingState'],
  ['roles', 'AdminCardLoadingSkeleton'],
  ['companyMembers', 'AdminInlineLoadingState'],
  ['disabledMembers', 'AdminInlineLoadingState'],
].forEach(([fileKey, token]) => {
  if (!sources[fileKey as keyof typeof files].includes(token)) {
    throw new Error(`${fileKey} must reference ${token}`);
  }
});

[
  '正在初始化平台权限',
  '正在加载工作台数据',
  '正在加载线索列表',
  '正在加载角色权限',
  '正在加载公司会员列表',
  '正在加载残疾人会员列表',
].forEach((token) => {
  const mergedSources = [
    sources.shell,
    sources.dashboard,
    sources.leads,
    sources.roles,
    sources.companyMembers,
    sources.disabledMembers,
  ].join('\n');

  if (!mergedSources.includes(token)) {
    throw new Error(`missing loading copy token: ${token}`);
  }
});

console.log('admin loading state guard passed');
