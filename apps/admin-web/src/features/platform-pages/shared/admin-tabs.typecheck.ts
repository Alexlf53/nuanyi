import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  AdminCountedTabs,
  buildAdminTabItems,
  buildCountedAdminTabItems,
  renderAdminTabLabel,
  withAdminTabCounts,
  type AdminTabItem,
} from './admin-tabs';

const sampleTabs: AdminTabItem[] = [
  { key: 'pending', label: '待审核', count: 2 },
  { key: 'all', label: '全部', count: 8 },
] as const;

const renderedItems = buildAdminTabItems(sampleTabs);
const renderedCountedItems = buildCountedAdminTabItems(
  [
    { key: 'pending', label: '待审核' },
    { key: 'all', label: '全部' },
  ],
  { pending: 2, all: 8 },
);
const countedTabs = withAdminTabCounts(
  [
    { key: 'pending', label: '待审核' },
    { key: 'approved', label: '已通过' },
  ],
  { pending: 2, approved: 0 },
);

if (renderedItems.length !== sampleTabs.length) {
  throw new Error('Admin tabs must map every configured tab item.');
}

if (renderedCountedItems.length !== 2) {
  throw new Error('Admin counted tab helper must map every configured tab item.');
}

if (typeof AdminCountedTabs !== 'function') {
  throw new Error('Admin counted tab shell must stay available for shared audit/list tabs.');
}

if (!countedTabs.every((tab) => typeof tab.count === 'number')) {
  throw new Error('Admin tabs count helper must attach numeric counts to every tab.');
}

const renderedLabel = renderAdminTabLabel('全部', 0);

if (!renderedLabel) {
  throw new Error('Admin tab label renderer must support zero counts.');
}

const projectRoot = process.cwd();
const tabUsageFiles = [
  'src/features/platform-pages/audit/audit-page.tsx',
  'src/features/platform-pages/audit/company-detail-drawer.tsx',
  'src/features/platform-pages/audit/company-audit-table.tsx',
  'src/features/platform-pages/audit/job-audit-page.tsx',
  'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  'src/features/platform-pages/audit/job-audit-table.tsx',
  'src/features/platform-pages/leads/leads-page.tsx',
  'src/features/platform-pages/risk/risk-page.tsx',
  'src/features/platform-pages/settings/roles-page.tsx',
  'src/features/platform-pages/settings/logs-page.tsx',
  'src/features/platform-pages/settings/configs-page.tsx',
  'src/features/platform-pages/shared/filter-card.tsx',
  'src/features/platform-pages/shared/audit-review-footer.tsx',
  'src/features/platform-pages/shared/admin-table-action-row.tsx',
  'src/features/platform-pages/shared/admin-tabs.tsx',
] as const;

const tabUsageSource = Object.fromEntries(
  tabUsageFiles.map((file) => [file, readFileSync(join(projectRoot, file), 'utf8')]),
);

function assertTableActionRowsUseSharedButtons(file: string, source: string) {
  const actionRows = Array.from(source.matchAll(/<AdminTableActionRow>[\s\S]*?<\/AdminTableActionRow>/g));

  if (actionRows.length === 0) {
    throw new Error(`${file} must use shared AdminTableActionRow for table actions.`);
  }

  actionRows.forEach((match, index) => {
    const rowSource = match[0];

    if (!rowSource.includes('AdminTableActionButton')) {
      throw new Error(`${file} table action row ${index + 1} must use AdminTableActionButton.`);
    }

    if (rowSource.includes('icon=')) {
      throw new Error(`${file} table action row ${index + 1} must not use icons.`);
    }

    if (/<Button[\s\S]*type="link"/.test(rowSource)) {
      throw new Error(`${file} table action row ${index + 1} must not inline AntD link Button.`);
    }

    if (/<Link[\s\S]*href=/.test(rowSource)) {
      throw new Error(`${file} table action row ${index + 1} must render navigation actions through AdminTableActionButton href.`);
    }
  });
}

if (!tabUsageSource['src/features/platform-pages/audit/audit-page.tsx'].includes('AdminStatusTabs')) {
  throw new Error('Company onboarding audit tabs must use AdminStatusTabs.');
}

if (!tabUsageSource['src/features/platform-pages/shared/admin-tabs.tsx'].includes('AdminTabCountLabel')) {
  throw new Error('Admin tab count label must be centralized in AdminTabCountLabel.');
}

[
  ['job audit tabs', tabUsageSource['src/features/platform-pages/audit/job-audit-page.tsx'], 'jobAuditTabs'],
  [
    'disability certification audit tabs',
    tabUsageSource['src/features/platform-pages/audit/disability-certification-audit-page.tsx'],
    'disabilityCertificationAuditTabs',
  ],
  ['resume matching lead tabs', tabUsageSource['src/features/platform-pages/leads/leads-page.tsx'], 'leadStatusTabItems'],
].forEach(([label, source, itemsToken]) => {
  const usesSharedCountedTabs = source.includes('<AdminCountedTabs') && source.includes(`items={${itemsToken}}`) && source.includes('counts={tabCounts}');
  const usesInlineCountedItems = source.includes(`buildCountedAdminTabItems(${itemsToken}, tabCounts)`);

  if (!usesSharedCountedTabs && !usesInlineCountedItems) {
    throw new Error(`${label} must show counts through AdminCountedTabs or buildCountedAdminTabItems.`);
  }

  if (source.includes(`buildAdminTabItems(withAdminTabCounts(${itemsToken}, tabCounts))`)) {
    throw new Error(`${label} must not inline counted tab helper composition.`);
  }
});

if (!tabUsageSource['src/features/platform-pages/audit/disability-certification-audit-page.tsx'].includes('<AdminPageShell>')) {
  throw new Error('Disability certification audit page must use AdminPageShell so filter/list spacing matches other admin pages.');
}

[
  'src/features/platform-pages/audit/company-audit-table.tsx',
  'src/features/platform-pages/audit/job-audit-table.tsx',
  'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
].forEach((file) => {
  const source = tabUsageSource[file];
  assertTableActionRowsUseSharedButtons(file, source);
});

if (!tabUsageSource['src/features/platform-pages/risk/risk-page.tsx'].includes('buildAdminTabItems')) {
  throw new Error('Risk tabs must use buildAdminTabItems.');
}

[
  'export function AdminTableActionRow',
  'export function AdminTableActionButton',
  'type="link"',
  'href={href}',
  'loading={loading}',
  'disabled={disabled}',
  'danger={danger}',
].forEach((token) => {
  if (!tabUsageSource['src/features/platform-pages/shared/admin-table-action-row.tsx'].includes(token)) {
    throw new Error(`Admin table action row/button shared component token is missing: ${token}.`);
  }
});

if (tabUsageSource['src/features/platform-pages/shared/admin-table-action-row.tsx'].includes('icon=')) {
  throw new Error('Admin table action button must not render icons.');
}

const globalCss = readFileSync(join(projectRoot, 'src/app/globals.css'), 'utf8');

if (!globalCss.includes('.admin-status-tab-active') || !globalCss.includes('font-weight: 700')) {
  throw new Error('Custom admin tabs must keep selected state bold.');
}

if (!globalCss.includes('.admin-main-stack .ant-tabs .ant-tabs-tab.ant-tabs-tab-active .ant-tabs-tab-btn')) {
  throw new Error('Ant Design admin tabs must keep selected state bold through shared CSS.');
}

if (!globalCss.includes('.admin-table-actions .ant-space-item') || !globalCss.includes('flex: 0 0 52px')) {
  throw new Error('Admin table action row must constrain AntD Space items to keep two actions per row.');
}

[
  '.admin-company-detail-drawer .ant-drawer-footer',
  '.admin-review-detail-drawer .ant-drawer-footer',
  '.admin-job-detail-drawer .ant-drawer-footer',
].forEach((drawerFooterToken) => {
  if (!globalCss.includes(drawerFooterToken) || !globalCss.includes('position: sticky')) {
    throw new Error(`Audit detail drawer footers must stay fixed at the bottom: ${drawerFooterToken}.`);
  }
});

if (!globalCss.includes('justify-content: center') || !globalCss.includes('.admin-detail-footer')) {
  throw new Error('Audit detail drawer footers must stay fixed at the bottom.');
}

if (!tabUsageSource['src/features/platform-pages/shared/audit-review-footer.tsx'].includes('AuditReviewFooter')) {
  throw new Error('Audit detail drawer footers must use shared AuditReviewFooter.');
}

[
  '.admin-filter-form',
  '.admin-filter-section-card',
  '.admin-list-filter-row',
  '.admin-filter-actions',
  '.admin-filter-section-card > .ant-card-body',
  'flex-wrap: wrap',
  'clamp(220px, 34vw, 560px)',
  'clamp(220px, 30vw, 420px)',
  'justify-content: flex-end',
].forEach((token) => {
  if (!globalCss.includes(token) && !tabUsageSource['src/features/platform-pages/shared/filter-card.tsx'].includes(token)) {
    throw new Error(`Admin filter responsive layout guard is missing ${token}.`);
  }
});

[
  'export function SearchCard',
  'cardClassName = \'admin-filter-section-card\'',
  'rowClassName = \'admin-list-filter-row\'',
  'export function FilterCard',
  '<SearchCard',
].forEach((token) => {
  if (!tabUsageSource['src/features/platform-pages/shared/filter-card.tsx'].includes(token)) {
    throw new Error(`Admin filters must be centralized in SearchCard/FilterCard: ${token}.`);
  }
});

[
  'src/features/platform-pages/risk/risk-page.tsx',
  'src/features/platform-pages/settings/roles-page.tsx',
  'src/features/platform-pages/settings/logs-page.tsx',
  'src/features/platform-pages/settings/configs-page.tsx',
  'src/features/platform-pages/audit/audit-page.tsx',
  'src/features/platform-pages/audit/job-audit-page.tsx',
  'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
].forEach((file) => {
  if (!tabUsageSource[file].includes('admin-filter-actions')) {
    throw new Error(`${file} filter actions must use shared responsive action class.`);
  }
});

[
  'src/features/platform-pages/audit/audit-page.tsx',
  'src/features/platform-pages/audit/job-audit-page.tsx',
  'src/features/platform-pages/audit/disability-certification-audit-page.tsx',
  'src/features/platform-pages/leads/leads-page.tsx',
].forEach((file) => {
  const source = tabUsageSource[file];
  if (!source.includes('SearchCard')) {
    throw new Error(`${file} must render filters through SearchCard.`);
  }

  if (source.indexOf('<SearchCard') > source.indexOf('admin-page-fill')) {
    throw new Error(`${file} must render the filter card above the list card.`);
  }

  const filterIndex = source.indexOf('admin-list-filter-row') >= 0
    ? source.indexOf('admin-list-filter-row')
    : source.indexOf('admin-lead-filter-grid');
  const tabIndex = source.indexOf('<Tabs') >= 0
    ? source.indexOf('<Tabs')
    : source.indexOf('<AdminStatusTabs') >= 0
      ? source.indexOf('<AdminStatusTabs')
      : source.indexOf('<AdminCountedTabs');

  if (filterIndex < 0 || tabIndex < 0 || filterIndex > tabIndex) {
    throw new Error(`${file} must render the filter/search area above status tabs.`);
  }
});

if (globalCss.includes('grid-template-columns: repeat(3, minmax(180px, 1fr))')) {
  throw new Error('Admin filter forms must not use equal 1fr columns that stretch controls too wide.');
}

const companyOnboardingAuditPageSource = tabUsageSource['src/features/platform-pages/audit/audit-page.tsx'];
[
  'admin-company-onboarding-filter-row',
  'admin-company-onboarding-filter-item',
  'admin-company-onboarding-filter-input',
  'label="企业名称/简称"',
  'label="统一社会信用代码"',
  'label="招聘联系人"',
  'label="手机号/微信/邮箱"',
  'label="提交时间"',
  'buildCompanyOnboardingKeyword(draftFilters)',
].forEach((token) => {
  if (!companyOnboardingAuditPageSource.includes(token) && !globalCss.includes(token)) {
    throw new Error(`Company onboarding audit filters must stay split into focused controls: ${token}.`);
  }
});

const jobAuditPageSource = tabUsageSource['src/features/platform-pages/audit/job-audit-page.tsx'];
const disabilityCertificationAuditPageSource = tabUsageSource['src/features/platform-pages/audit/disability-certification-audit-page.tsx'];

if (!jobAuditPageSource.includes('label="职位名称/企业"')) {
  throw new Error('Job audit search filter must show a visible label, not rely on placeholder-only copy.');
}

[
  'label="姓名/手机号/证件号"',
  'label="提交时间"',
  '<AdminPageShell>',
].forEach((token) => {
  if (!disabilityCertificationAuditPageSource.includes(token)) {
    throw new Error(`Disability certification audit filters/layout must keep acceptance token: ${token}.`);
  }
});

[
  companyOnboardingAuditPageSource,
  jobAuditPageSource,
  disabilityCertificationAuditPageSource,
].forEach((source, index) => {
  if (!source.includes('SearchCard') || !source.includes('admin-page-fill')) {
    throw new Error(`Audit page ${index + 1} must keep separate SearchCard/list cards.`);
  }
});

[
  ['company onboarding audit detail drawer', tabUsageSource['src/features/platform-pages/audit/company-detail-drawer.tsx']],
  ['job audit detail drawer', jobAuditPageSource],
  ['disability certification audit detail drawer', disabilityCertificationAuditPageSource],
].forEach(([label, source]) => {
  if (!source.includes('AuditReviewFooter')) {
    throw new Error(`${label} must render footer actions through AuditReviewFooter.`);
  }

  if (source.includes('<Space className="admin-detail-footer"')) {
    throw new Error(`${label} must not inline drawer footer actions.`);
  }
});

if (companyOnboardingAuditPageSource.includes('搜索企业名称、简称、信用代码、招聘联系人、招聘联系人手机号、微信号、联系邮箱')) {
  throw new Error('Company onboarding audit page must not regress to one oversized all-in-one search placeholder.');
}
