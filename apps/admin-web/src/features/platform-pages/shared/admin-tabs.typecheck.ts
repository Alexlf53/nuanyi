import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { buildAdminTabItems, renderAdminTabLabel, type AdminTabItem } from './admin-tabs';

const sampleTabs: AdminTabItem[] = [
  { key: 'pending', label: '待审核', count: 2 },
  { key: 'all', label: '全部', count: 8 },
] as const;

const renderedItems = buildAdminTabItems(sampleTabs);

if (renderedItems.length !== sampleTabs.length) {
  throw new Error('Admin tabs must map every configured tab item.');
}

const renderedLabel = renderAdminTabLabel('全部', 0);

if (!renderedLabel) {
  throw new Error('Admin tab label renderer must support zero counts.');
}

const projectRoot = process.cwd();
const tabUsageFiles = [
  'src/features/platform-pages/audit/audit-page.tsx',
  'src/features/platform-pages/audit/job-audit-page.tsx',
  'src/features/platform-pages/risk/risk-page.tsx',
] as const;

const tabUsageSource = Object.fromEntries(
  tabUsageFiles.map((file) => [file, readFileSync(join(projectRoot, file), 'utf8')]),
);

if (!tabUsageSource['src/features/platform-pages/audit/audit-page.tsx'].includes('AdminStatusTabs')) {
  throw new Error('Company onboarding audit tabs must use AdminStatusTabs.');
}

if (!tabUsageSource['src/features/platform-pages/audit/job-audit-page.tsx'].includes('buildAdminTabItems')) {
  throw new Error('Job audit tabs must use buildAdminTabItems.');
}

if (!tabUsageSource['src/features/platform-pages/risk/risk-page.tsx'].includes('buildAdminTabItems')) {
  throw new Error('Risk tabs must use buildAdminTabItems.');
}

const globalCss = readFileSync(join(projectRoot, 'src/app/globals.css'), 'utf8');

if (!globalCss.includes('.admin-status-tab-active') || !globalCss.includes('font-weight: 700')) {
  throw new Error('Custom admin tabs must keep selected state bold.');
}

if (!globalCss.includes('.admin-main-stack .ant-tabs .ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn')) {
  throw new Error('Ant Design admin tabs must keep selected state bold through shared CSS.');
}
